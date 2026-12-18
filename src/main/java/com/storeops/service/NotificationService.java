
package com.storeops.service;

import com.storeops.dto.NotificationResponse;
import com.storeops.entity.AppNotification;
import com.storeops.repository.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(NotificationResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount() {
        return notificationRepository.countByReadFalse();
    }

    @Transactional
    public NotificationResponse createNotification(
            String title, String message, String type) {

        AppNotification notification =
                new AppNotification(title, message, type);

        return NotificationResponse.from(
                notificationRepository.save(notification)
        );
    }

    @Transactional
    public NotificationResponse markAsRead(Long id) {
        AppNotification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Notification not found"
                ));

        notification.setRead(true);

        return NotificationResponse.from(
                notificationRepository.save(notification)
        );
    }

    @Transactional
    public void markAllAsRead() {
        List<AppNotification> notifications =
                notificationRepository.findAllByOrderByCreatedAtDesc();

        notifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    @Transactional
    public void deleteNotification(Long id) {
        if (!notificationRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Notification not found"
            );
        }

        notificationRepository.deleteById(id);
    }
}
