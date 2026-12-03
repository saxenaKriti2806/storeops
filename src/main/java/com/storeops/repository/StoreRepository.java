
package com.storeops.repository;

import com.storeops.entity.Store;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoreRepository extends JpaRepository<Store, Long> {

    boolean existsByStoreCode(String storeCode);

}
