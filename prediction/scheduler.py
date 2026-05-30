import logging
import time
from apscheduler.schedulers.background import BackgroundScheduler
from config import PREDICTION_INTERVAL_SECONDS
from redis_client import RedisClient
from predictor import Predictor

logger = logging.getLogger(__name__)


def run_prediction_cycle(redis_client: RedisClient, predictor: Predictor):
    try:
        timeseries = redis_client.get_timeseries()
        result = predictor.predict_flow(timeseries)

        if result["prediction"]:
            prediction_data = {
                "prediction": result["prediction"],
                "confidence": result["confidence"],
                "peakTime": result["peakTime"],
                "peakCount": result["peakCount"],
                "updatedAt": int(time.time()),
            }
            redis_client.set_prediction(prediction_data)
            logger.info(
                f"Prediction updated: peak={result['peakCount']} at {result['peakTime']}"
            )

        areas = redis_client.get_all_areas()
        area_list = []
        for area_id, data in areas.items():
            data["area_id"] = area_id
            area_list.append(data)

        if area_list:
            alerts = redis_client.generate_alerts(area_list)
            if alerts:
                logger.warning(f"Generated {len(alerts)} alerts")

    except Exception as e:
        logger.error(f"Prediction cycle failed: {e}")


def start_scheduler():
    redis_client = RedisClient()
    predictor = Predictor()

    scheduler = BackgroundScheduler()
    scheduler.add_job(
        run_prediction_cycle,
        "interval",
        seconds=PREDICTION_INTERVAL_SECONDS,
        args=[redis_client, predictor],
    )
    scheduler.start()
    logger.info(f"Scheduler started with interval={PREDICTION_INTERVAL_SECONDS}s")
    return scheduler
