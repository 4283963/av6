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

local red = redis:new()
red:set_timeouts(1000, 1000, 1000)

local ok, conn_err = red:connect("127.0.0.1", 6379)
if not ok then
    error_response(500, "redis connection failed: " .. (conn_err or "unknown"))
    return
end

local hash_data, hgetall_err = red:hgetall("passenger:prediction")
if hgetall_err then
    red:close()
    error_response(500, "hgetall prediction failed: " .. hgetall_err)
    return
end

if not hash_data or #hash_data == 0 then
    local ok, put_err = red:set_keepalive(10000, 100)
    if not ok then
        red:close()
    end
    json_response({
        code = 0,
        message = "ok",
        data = {
            predictions = {},
            confidenceBand = {},
            peakInfo = {},
            timestamp = ngx.now() * 1000
        }
    })
    return
end

local prediction_map = {}
for i = 1, #hash_data, 2 do
    prediction_map[hash_data[i]] = hash_data[i + 1]
end

local predictions = {}
if prediction_map.predictions then
    local decoded, decode_err = cjson.decode(prediction_map.predictions)
    if decoded then
        predictions = decoded
    end
end

local confidence_band = {}
if prediction_map.confidenceBand then
    local decoded, decode_err = cjson.decode(prediction_map.confidenceBand)
    if decoded then
        confidence_band = decoded
    end
end

local peak_info = {}
if prediction_map.peakInfo then
    local decoded, decode_err = cjson.decode(prediction_map.peakInfo)
    if decoded then
        peak_info = decoded
    end
end

local ok, put_err = red:set_keepalive(10000, 100)
if not ok then
    red:close()
end

json_response({
    code = 0,
    message = "ok",
    data = {
        predictions = predictions,
        confidenceBand = confidence_band,
        peakInfo = peak_info,
        timestamp = ngx.now() * 1000
    }
})
