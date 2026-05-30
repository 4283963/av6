local cjson = require "cjson"
local redis = require "resty.redis"

local areas_config = {
    ["main-entrance"] = 5000,
    ["east-gate"] = 3000,
    ["west-gate"] = 3000,
    ["scenic-lake"] = 8000,
    ["ancient-temple"] = 4000,
    ["peak-tower"] = 2000,
    ["garden"] = 6000,
    ["waterfall"] = 3500
}

local red = redis:new()
red:set_timeouts(1000, 1000, 1000)

local ok, err = red:connect("127.0.0.1", 6379)
if not ok then
    ngx.say("failed to connect to redis: ", err)
    return
end

red:del("passenger:config:areas")
for area_id, capacity in pairs(areas_config) do
    local _, hset_err = red:hset("passenger:config:areas", area_id, capacity)
    if hset_err then
        ngx.say("failed to set config for ", area_id, ": ", hset_err)
        return
    end
end
ngx.say("initialized passenger:config:areas with ", #areas_config, " areas")

red:set("passenger:total", 0)
ngx.say("initialized passenger:total to 0")

for area_id, _ in pairs(areas_config) do
    local key = "passenger:area:" .. area_id
    red:del(key)
    red:hset(key, "count", 0)
    ngx.say("initialized ", key, " count=0")
end

local ok, put_err = red:set_keepalive(10000, 100)
if not ok then
    red:close()
end

ngx.say("redis initialization complete")
