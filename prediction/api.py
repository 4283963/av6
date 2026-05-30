import asyncio
import json
import time
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from typing import Optional
from redis_client import RedisClient
from scheduler import start_scheduler

app = FastAPI(title="Scenic Area Passenger Flow Prediction Service")

scheduler_instance = None
redis_client: Optional[RedisClient] = None


class AreaInfo(BaseModel):
    area_id: str
    name: str
    count: int
    capacity: int
    ratio: float
    level: str


class RealtimeDataResponse(BaseModel):
    total: int
    areas: list
    records: list
    alerts: list
    timestamp: int


@app.on_event("startup")
async def startup_event():
    global scheduler_instance, redis_client
    redis_client = RedisClient()
    scheduler_instance = start_scheduler()


@app.on_event("shutdown")
async def shutdown_event():
    if scheduler_instance:
        scheduler_instance.shutdown()


@app.get("/api/data/realtime", response_model=RealtimeDataResponse)
async def get_realtime_data():
    total = redis_client.get_total_passengers()
    raw_areas = redis_client.get_all_areas()
    areas = []
    for area_id, data in raw_areas.items():
        from config import AREAS

        area_cfg = AREAS.get(area_id, {})
        capacity = area_cfg.get("capacity", data.get("capacity", 0))
        count = data.get("count", 0)
        ratio = round(count / capacity, 2) if capacity > 0 else 0
        if ratio >= area_cfg.get("danger_threshold", 0.9):
            level = "danger"
        elif ratio >= area_cfg.get("warning_threshold", 0.7):
            level = "warning"
        else:
            level = "normal"
        areas.append(
            AreaInfo(
                area_id=area_id,
                name=area_cfg.get("name", area_id),
                count=count,
                capacity=capacity,
                ratio=ratio,
                level=level,
            )
        )
    records = redis_client.get_latest_records()
    alerts = redis_client.get_alerts()
    return RealtimeDataResponse(
        total=total, areas=areas, records=records, alerts=alerts, timestamp=int(time.time())
    )


@app.get("/api/data/prediction")
async def get_prediction_data():
    data = redis_client.get_prediction()
    return data


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            total = redis_client.get_total_passengers()
            raw_areas = redis_client.get_all_areas()
            prediction = redis_client.get_prediction()
            payload = {
                "realtime": {"total": total, "areas": raw_areas, "timestamp": int(time.time())},
                "prediction": prediction,
            }
            await websocket.send_text(json.dumps(payload))
            await asyncio.sleep(5)
    except WebSocketDisconnect:
        pass
