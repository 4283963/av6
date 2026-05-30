REDIS_HOST = "127.0.0.1"
REDIS_PORT = 6379
REDIS_DB = 0

PREDICTION_INTERVAL_SECONDS = 10
PREDICTION_HORIZON_MINUTES = 60
PREDICTION_STEP_MINUTES = 5

AREAS = {
    "main-entrance": {
        "name": "\u4e3b\u5165\u53e3",
        "capacity": 5000,
        "warning_threshold": 0.7,
        "danger_threshold": 0.9,
    },
    "east-gate": {
        "name": "\u4e1c\u95e8",
        "capacity": 3000,
        "warning_threshold": 0.7,
        "danger_threshold": 0.9,
    },
    "west-gate": {
        "name": "\u897f\u95e8",
        "capacity": 3000,
        "warning_threshold": 0.7,
        "danger_threshold": 0.9,
    },
    "scenic-lake": {
        "name": "\u666f\u89c2\u6e56",
        "capacity": 8000,
        "warning_threshold": 0.7,
        "danger_threshold": 0.9,
    },
    "ancient-temple": {
        "name": "\u53e4\u5e99",
        "capacity": 4000,
        "warning_threshold": 0.7,
        "danger_threshold": 0.9,
    },
    "peak-tower": {
        "name": "\u98de\u5cf0\u5854",
        "capacity": 2000,
        "warning_threshold": 0.7,
        "danger_threshold": 0.9,
    },
    "garden": {
        "name": "\u82b1\u56ed",
        "capacity": 6000,
        "warning_threshold": 0.7,
        "danger_threshold": 0.9,
    },
    "waterfall": {
        "name": "\u7011\u5e03",
        "capacity": 3500,
        "warning_threshold": 0.7,
        "danger_threshold": 0.9,
    },
}
