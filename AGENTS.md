# Architecture rules

- Keep offline part matching in a pure service and derive results from the subscribed inventory hook; this supports deterministic checks and live stock updates without remote calls.