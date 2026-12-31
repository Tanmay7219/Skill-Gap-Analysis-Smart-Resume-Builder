package com.careercraft.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

@Component
public class JsonValueCodec {
    private final ObjectMapper objectMapper;

    public JsonValueCodec(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public String toStorage(JsonNode node) {
        if (node == null || node.isNull()) return "";
        if (node.isTextual()) return node.asText();
        return node.toString();
    }

    public JsonNode fromStorage(String value) {
        if (value == null || value.isBlank()) return objectMapper.nullNode();
        try {
            return objectMapper.readTree(value);
        } catch (JsonProcessingException ignored) {
            return objectMapper.getNodeFactory().textNode(value);
        }
    }

    public String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialize stored JSON.", exception);
        }
    }

    public <T> T fromJson(String value, Class<T> type) {
        try {
            return objectMapper.readValue(value, type);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Stored JSON data is invalid.", exception);
        }
    }
}
