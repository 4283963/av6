import logging
import uvicorn
from api import app

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

logger = logging.getLogger(__name__)


if __name__ == "__main__":
    logger.info("Starting Passenger Flow Prediction Service on 0.0.0.0:8000")
    uvicorn.run(app, host="0.0.0.0", port=8000)
