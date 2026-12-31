package com.careercraft.exception;

import java.time.Instant;
import java.util.Map;

public record ApiError(int status, String error, String message, Map<String, String> details, String path, Instant timestamp) {
}
