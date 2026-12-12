package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.NotificationResponse;
import com.smartfinancemanager.entity.Notification;
import com.smartfinancemanager.exception.ResourceNotFoundException;
import com.smartfinancemanager.repository.NotificationRepository;
import com.smartfinancemanager.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotifications(Boolean unreadOnly) {
        Long userId = SecurityUtils.requireCurrentUserId();
        List<Notification> notifications;
        if (Boolean.TRUE.equals(unreadOnly)) {
            notifications = notificationRepository.findByUserIdAndReadOrderByCreatedAtDescIdDesc(userId, false);
        } else if (Boolean.FALSE.equals(unreadOnly)) {
            notifications = notificationRepository.findByUserIdAndReadOrderByCreatedAtDescIdDesc(userId, true);
        } else {
            notifications = notificationRepository.findByUserIdOrderByCreatedAtDescIdDesc(userId);
        }
        return notifications.stream().map(NotificationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Long> getUnreadCount() {
        Long userId = SecurityUtils.requireCurrentUserId();
        return Map.of("unreadCount", notificationRepository.countByUserIdAndReadFalse(userId));
    }

    @Transactional
    public NotificationResponse markAsRead(Long id) {
        Long userId = SecurityUtils.requireCurrentUserId();
        Notification notification = notificationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (!notification.isRead()) {
            notification.setRead(true);
            notification.setReadAt(Instant.now());
            notification = notificationRepository.saveAndFlush(notification);
        }
        return NotificationResponse.from(notification);
    }

    @Transactional
    public Map<String, Object> markAllAsRead() {
        Long userId = SecurityUtils.requireCurrentUserId();
        int updated = notificationRepository.markAllAsReadByUserId(userId, Instant.now());
        return Map.of(
                "message", "All notifications marked as read",
                "markedCount", updated
        );
    }
}
