package com.smartfinancemanager.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.smartfinancemanager.entity.Notification;
import com.smartfinancemanager.enums.NotificationType;

import java.math.BigDecimal;
import java.time.Instant;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record NotificationResponse(
        Long id,
        NotificationType type,
        String title,
        String message,
        BigDecimal thresholdAmount,
        BigDecimal currentAmount,
        String periodKey,
        boolean read,
        Instant readAt,
        Instant createdAt
) {
    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getThresholdAmount(),
                notification.getCurrentAmount(),
                notification.getPeriodKey(),
                notification.isRead(),
                notification.getReadAt(),
                notification.getCreatedAt()
        );
    }
}
