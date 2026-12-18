
package com.storeops.repository;

import com.storeops.entity.AppNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository
        extends JpaRepository<AppNotification, Long> {

    List<AppNotification> findAllByOrderByCreatedAtDesc();

    long countByReadFalse();
}
