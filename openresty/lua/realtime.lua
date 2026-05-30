local cjson = require "cjson"
local redis = require "resty.redis"

local function json_response(data)
    ngx.header["Content-Type"] = "application/json"
    ngx.say(cjson.encode(data))
    ngx.exit(ngx.HTTP_OK)
end

local function error_response(code, message)
    ngx.status = 500
    ngx.header["Content-Type"] = "application/json"
    ngx.say(cjson.encode({
        code = code,
        message = message,
        data = { success = false }
    }))
    ngx.exit(ngx.HTTP_OK)
end

local function get_congestion_level(count, capacity)
    if not capacity or capacity <= 0 then
        return "unknown"
    end
    local ratio = count / capacity
    if ratio < 0.3 then
        return "low"
    elseif ratio < 0.6 then
        return "medium"
    elseif ratio < 0.85 then
        return "high"
    else
        return "critical"
    end
end

local function get_alert_status(count, capacity)
    if not capacity or capacity <= 0 then
        return "normal"
    end
    local ratio = count / capacity
    if ratio >= 0.95 then
        return "critical"
    elseif ratio >= 0.7 then
        return "warning"
    else
        return "normal"
    end
end

local function get_area_name(area_id)
    local names = {
        ["main-entrance"] = "主入口",
        ["east-gate"] = "东门",
        ["west-gate"] = "西门",
        ["scenic-lake"] = "景观湖",
        ["ancient-temple"] = "古寺",
        ["peak-tower"] = "观峰塔",
        ["garden"] = "百花园",
        ["waterfall"] = "飞瀑区",
    }
    return names[area_id] or area_id
end

local red = redis:new()
red:set_timeouts(1000, 1000, 1000)

local ok, conn_err = red:connect("127.0.0.1", 6379)
if not ok then
    error_response(500, "redis connection failed: " .. (conn_err or "unknown"))
    return
end

local total, total_err = red:get("passenger:total")
if total_err then
    red:close()
    error_response(500, "get total failed: " .. total_err)
    return
end
total = tonumber(total) or 0

local area_keys = {}
local cursor = "0"
repeat
    local res, scan_err = red:scan(cursor, "MATCH", "passenger:area:*", "COUNT", 50)
    if scan_err then
        red:close()
        error_response(500, "scan areas failed: " .. scan_err)
        return
    end
    cursor = res[1]
    for _, key in ipairs(res[2]) do
        table.insert(area_keys, key)
    end
until cursor == "0"

local areas = {}
local alerts = {}
for _, key in ipairs(area_keys) do
    local area_id = key:match("passenger:area:(.+)")
    if area_id then
        local hash_data, hgetall_err = red:hgetall(key)
        if hgetall_err then
            red:close()
            error_response(500, "hgetall area failed: " .. hgetall_err)
            return
        end

        local area_info = {}
        for i = 1, #hash_data, 2 do
            area_info[hash_data[i]] = hash_data[i + 1]
        end

        local count = tonumber(area_info.count) or 0
        local capacity_str, cap_err = red:hget("passenger:config:areas", area_id)
        local capacity = 0
        if capacity_str and capacity_str ~= ngx.null then
            capacity = tonumber(capacity_str) or 0
        end

        local congestionLevel = get_congestion_level(count, capacity)
        local alertStatus = get_alert_status(count, capacity)
        local areaName = get_area_name(area_id)

        table.insert(areas, {
            areaId = area_id,
            areaName = areaName,
            count = count,
            capacity = capacity,
            congestionLevel = congestionLevel,
            alertStatus = alertStatus
        })

        if alertStatus ~= "normal" then
            table.insert(alerts, {
                id = "alert-" .. area_id .. "-" .. alertStatus,
                type = alertStatus == "critical" and "capacity" or "congestion",
                level = alertStatus == "critical" and "danger" or "warning",
                alertStatus = alertStatus,
                message = alertStatus == "critical"
                    and areaName .. "客流已达容量" .. math.floor(count / capacity * 100) .. "%，请立即疏导"
                    or areaName .. "客流接近饱和(" .. math.floor(count / capacity * 100) .. "%)，请注意疏导",
                areaId = area_id,
                areaName = areaName,
                timestamp = ngx.now() * 1000,
                count = count,
                capacity = capacity
            })
        end
    end
end

local records_raw, lrange_err = red:lrange("passenger:records", 0, 19)
if lrange_err then
    red:close()
    error_response(500, "lrange records failed: " .. lrange_err)
    return
end

local records = {}
for _, rec_str in ipairs(records_raw) do
    local rec = cjson.decode(rec_str)
    table.insert(records, rec)
end

local ok, put_err = red:set_keepalive(10000, 100)
if not ok then
    red:close()
end

json_response({
    code = 0,
    message = "ok",
    data = {
        totalPassengers = total,
        areas = areas,
        alerts = alerts,
        recentRecords = records,
        timestamp = ngx.now() * 1000
    }
})
