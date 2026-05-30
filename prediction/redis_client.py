import json
import time
import redis
from config import REDIS_HOST, REDIS_PORT, REDIS_DB, AREAS


class RedisClient:
    def __init__(self):
        pool = redis.ConnectionPool(
            host=REDIS_HOST, port=REDIS_PORT, db=REDIS_DB, decode_responses=True
        )
        self.client = redis.Redis(connection_pool=pool)

    def get_total_passengers(self) -> int:
        val = self.client.get("passenger:total")
        return int(val) if val else 0

    def get_timeseries(self, count: int = 100) -> list:
        raw = self.client.zrange("passenger:timeseries", 0, count - 1, withscores=True)
        return [(int(score), int(member)) for member, score in raw]

    def get_area_data(self, area_id: str) -> dict:
        data = self.client.hgetall(f"passenger:area:{area_id}")
        if data:
            for key in ("count", "capacity"):
                if key in data:
                    data[key] = int(data[key])
        return data

    def get_all_areas(self) -> dict:
        keys = self.client.keys("passenger:area:*")
        result = {}
        for key in keys:
            area_id = key.split(":")[-1]
            data = self.get_area_data(area_id)
            if data:
                data["alert_status"] = "normal"
            result[area_id] = data
        return result

    def set_prediction(self, prediction_data: dict):
        serialized = {k: json.dumps(v) for k, v in prediction_data.items()}
        self.client.hset("passenger:prediction", mapping=serialized)

    def get_prediction(self) -> dict:
        raw = self.client.hgetall("passenger:prediction")
        result = {}
        for k, v in raw.items():
            try:
                result[k] = json.loads(v)
            except (json.JSONDecodeError, TypeError):
                result[k] = v
        return result

    def get_latest_records(self, count: int = 20) -> list:
        items = self.client.lrange("passenger:records", 0, count - 1)
        return [json.loads(item) for item in items]

    def get_alerts(self) -> list:
        items = self.client.lrange("passenger:alerts", 0, -1)
        return [json.loads(item) for item in items]

    def generate_alerts(self, area_data: list) -> list:
        alerts = []
        for area in area_data:
            area_id = area.get("area_id", "")
            count = int(area.get("count", 0))
            area_config = AREAS.get(area_id)
            if not area_config:
                continue
            capacity = area_config["capacity"]
            ratio = count / capacity if capacity > 0 else 0

            if ratio >= 0.95:
                alert_status = "critical"
                level = "danger"
                alert_type = "capacity"
                message = f"{area_config['name']}客流已达容量{round(ratio * 100)}%，请立即疏导"
            elif ratio >= area_config["danger_threshold"]:
                alert_status = "warning"
                level = "danger"
                alert_type = "capacity"
                message = f"{area_config['name']}客流接近容量上限({round(ratio * 100)}%)，请准备疏导"
            elif ratio >= area_config["warning_threshold"]:
                alert_status = "warning"
                level = "warning"
                alert_type = "congestion"
                message = f"{area_config['name']}客流接近饱和({round(ratio * 100)}%)，请注意疏导"
            else:
                continue

            area["alert_status"] = alert_status

            alerts.append(
                {
                    "id": f"alert-{area_id}-{alert_status}-{int(time.time() * 1000)}",
                    "area_id": area_id,
                    "area_name": area_config["name"],
                    "type": alert_type,
                    "level": level,
                    "alertStatus": alert_status,
                    "message": message,
                    "count": count,
                    "capacity": capacity,
                    "ratio": round(ratio, 2),
                    "timestamp": int(time.time() * 1000),
                }
            )
        if alerts:
            self.client.lpush("passenger:alerts", json.dumps(alerts))
        return alerts
