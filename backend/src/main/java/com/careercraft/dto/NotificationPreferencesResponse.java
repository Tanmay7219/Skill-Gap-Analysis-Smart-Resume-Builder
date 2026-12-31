package com.careercraft.dto;

import com.careercraft.entity.User;

public record NotificationPreferencesResponse(boolean weeklyDigest, boolean atsScoreAlerts) {
    public static NotificationPreferencesResponse from(User user) {
        return new NotificationPreferencesResponse(user.isWeeklyDigest(), user.isAtsScoreAlerts());
    }
}
