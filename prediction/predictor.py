import logging
import numpy as np
from config import PREDICTION_HORIZON_MINUTES, PREDICTION_STEP_MINUTES

logger = logging.getLogger(__name__)


class Predictor:
    def predict_flow(self, historical_data: list) -> dict:
        if not historical_data or len(historical_data) < 2:
            return self._empty_result()

        sorted_data = sorted(historical_data, key=lambda x: x[0])
        timestamps = [t for t, _ in sorted_data]
        counts = [c for _, c in sorted_data]
        steps = PREDICTION_HORIZON_MINUTES // PREDICTION_STEP_MINUTES
        step_seconds = PREDICTION_STEP_MINUTES * 60

        if len(historical_data) < 10:
            return self._linear_extrapolation(timestamps, counts, steps, step_seconds)

        try:
            return self._holt_winters(timestamps, counts, steps, step_seconds)
        except Exception as e:
            logger.error(f"Holt-Winters failed: {e}")
            return self._fallback_extrapolation(timestamps, counts, steps, step_seconds)

    def _holt_winters(self, timestamps, counts, steps, step_seconds):
        from statsmodels.tsa.holtwinters import ExponentialSmoothing

        series = np.array(counts, dtype=float)
        model = ExponentialSmoothing(
            series, trend="add", seasonal=None, initialization_method="estimated"
        )
        fitted = model.fit()

        forecast = fitted.forecast(steps)

        try:
            sim = fitted.simulate(steps, repetitions=100, random_errors=np.random.randn)
            upper = forecast + 1.28 * sim.std(axis=1)
            lower = np.maximum(forecast - 1.28 * sim.std(axis=1), 0)
        except Exception:
            upper = forecast * 1.15
            lower = forecast * 0.85

        last_ts = timestamps[-1]
        prediction = []
        upper_list = []
        lower_list = []

        for i in range(steps):
            ts = last_ts + (i + 1) * step_seconds
            pred_val = max(0, int(round(forecast[i])))
            prediction.append({"timestamp": ts, "predictedCount": pred_val})
            upper_list.append({"timestamp": ts, "predictedCount": max(0, int(round(upper[i])))})
            lower_list.append({"timestamp": ts, "predictedCount": max(0, int(round(lower[i])))})

        peak_item = max(prediction, key=lambda x: x["predictedCount"])

        return {
            "prediction": prediction,
            "confidence": {"upper": upper_list, "lower": lower_list},
            "peakTime": peak_item["timestamp"],
            "peakCount": peak_item["predictedCount"],
        }

    def _linear_extrapolation(self, timestamps, counts, steps, step_seconds):
        if len(timestamps) < 2:
            return self._fallback_extrapolation(timestamps, counts, steps, step_seconds)

        t_arr = np.array(timestamps, dtype=float)
        c_arr = np.array(counts, dtype=float)
        slope = (c_arr[-1] - c_arr[0]) / (t_arr[-1] - t_arr[0]) if t_arr[-1] != t_arr[0] else 0

        last_ts = timestamps[-1]
        last_count = counts[-1]
        prediction = []

        for i in range(steps):
            ts = last_ts + (i + 1) * step_seconds
            val = max(0, int(round(last_count + slope * (ts - last_ts))))
            prediction.append({"timestamp": ts, "predictedCount": val})

        upper = [
            {"timestamp": p["timestamp"], "predictedCount": int(p["predictedCount"] * 1.15)}
            for p in prediction
        ]
        lower = [
            {"timestamp": p["timestamp"], "predictedCount": int(p["predictedCount"] * 0.85)}
            for p in prediction
        ]

        peak_item = max(prediction, key=lambda x: x["predictedCount"])

        return {
            "prediction": prediction,
            "confidence": {"upper": upper, "lower": lower},
            "peakTime": peak_item["timestamp"],
            "peakCount": peak_item["predictedCount"],
        }

    def _fallback_extrapolation(self, timestamps, counts, steps, step_seconds):
        last_ts = timestamps[-1] if timestamps else 0
        last_count = counts[-1] if counts else 0
        prediction = []

        for i in range(steps):
            ts = last_ts + (i + 1) * step_seconds
            prediction.append({"timestamp": ts, "predictedCount": last_count})

        upper = [
            {"timestamp": p["timestamp"], "predictedCount": int(p["predictedCount"] * 1.15)}
            for p in prediction
        ]
        lower = [
            {"timestamp": p["timestamp"], "predictedCount": int(p["predictedCount"] * 0.85)}
            for p in prediction
        ]

        return {
            "prediction": prediction,
            "confidence": {"upper": upper, "lower": lower},
            "peakTime": last_ts + step_seconds,
            "peakCount": last_count,
        }

    def _empty_result(self):
        return {
            "prediction": [],
            "confidence": {"upper": [], "lower": []},
            "peakTime": 0,
            "peakCount": 0,
        }
