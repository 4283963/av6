local cjson = require "cjson"
local redis = require "resty.redis"

local function json_response(code, message, data)
    ngx.status = code == 0 and 200 or 500
    ngx.header["Content-Type"] = "application/json"
    ngx.say(cjson.encode({
        code = code,
        message = message,
        data = data
    }))
    ngx.exit(ngx.HTTP_OK)
end

local rate_dict = ngx.shared.rate_limit

ngx.req.read_body()
local body = ngx.req.get_body_data()

if not body then
    json_response(500, "empty request body", { success = false })
    return
end

local data, err = cjson.decode(body)
if not data then
    json_response(500, "invalid json: " .. (err or "parse error"), { success = false })
    return
end

local gate_id = data.gateId
local area_id = data.areaId
local timestamp = data.timestamp
local passenger_count = data.passengerCount
local card_type = data.cardType

if not gate_id or gate_id == "" then
    json_response(500, "missing required field: gateId", { success = false })
    return
end

if not area_id or area_id == "" then
    json_response(500, "missing required field: areaId", { success = false })
    return
end

if not passenger_count then
    json_response(500, "missing required field: passengerCount", { success = false })
    return
end

passenger_count = tonumber(passenger_count)
if not passenger_count or passenger_count < 0 then
    json_response(500, "invalid passengerCount", { success = false })
    return
end

local rate_key = "rate:" .. gate_id
local current_rate, _ = rate_dict:get(rate_key)
current_rate = current_rate or 0

if current_rate >= 100 then
    json_response(500, "rate limit exceeded for gate: " .. gate_id, { success = false })
    return
end

rate_dict:incr(rate_key, 1, 0, 1)

local red = redis:new()
red:set_timeouts(1000, 1000, 1000)

local ok, conn_err = red:connect("127.0.0.1", 6379)
if not ok then
    json_response(500, "redis connection failed: " .. (conn_err or "unknown"), { success = false })
    return
end

local ts = timestamp or ngx.now()
ts = tonumber(ts) or ngx.now()

local _, incrby_err = red:incrby("passenger:total", passenger_count)
if incrby_err then
    red:close()
    json_response(500, "incrby total failed: " .. incrby_err, { success = false })
    return
end

local _, hincrby_err = red:hincrby("passenger:area:" .. area_id, "count", passenger_count)
if hincrby_err then
    red:close()
    json_response(500, "hincrby area failed: " .. hincrby_err, { success = false })
    return
end

local _, zadd_err = red:zadd("passenger:timeseries", ts, cjson.encode({
    gateId = gate_id,
    areaId = area_id,
    passengerCount = passenger_count,
    timestamp = ts,
    cardType = card_type
}))
if zadd_err then
    red:close()
    json_response(500, "zadd timeseries failed: " .. zadd_err, { success = false })
    return
end

red:expire("passenger:timeseries", 7 * 24 * 3600)

local record = cjson.encode({
    gateId = gate_id,
    areaId = area_id,
    passengerCount = passenger_count,
    timestamp = ts,
    cardType = card_type
})

local _, lpush_err = red:lpush("passenger:records", record)
if lpush_err then
    red:close()
    json_response(500, "lpush records failed: " .. lpush_err, { success = false })
    return
end

red:ltrim("passenger:records", 0, 99)

local ok, put_err = red:set_keepalive(10000, 100)
if not ok then
    red:close()
end

json_response(0, "ok", { success = true })
