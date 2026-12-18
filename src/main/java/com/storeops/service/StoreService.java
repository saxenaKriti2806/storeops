
package com.storeops.service;

import com.storeops.entity.Store;
import com.storeops.repository.StoreRepository;
import com.storeops.exception.ResourceNotFoundException;
import com.storeops.exception.DuplicateResourceException;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StoreService {

    private final StoreRepository storeRepository;

    public StoreService(StoreRepository storeRepository) {
        this.storeRepository = storeRepository;
    }

    // Create Store
    public Store createStore(Store store) {
        if (storeRepository.existsByStoreCode(store.getStoreCode())) {
            throw new DuplicateResourceException(
                "Store with code " + store.getStoreCode() + " already exists"
            );
        }
        return storeRepository.save(store);
    }

    // Get All Stores
    public List<Store> getAllStores() {
        return storeRepository.findAll();
    }

    // Get Store By ID
    public Store getStoreById(Long id) {
        return storeRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Store not found with id: " + id
                    )
                );
    }

    // Update Store
    public Store updateStore(Long id, Store updatedStore) {
        Store existingStore = getStoreById(id);

        if (!existingStore.getStoreCode().equals(updatedStore.getStoreCode())
                && storeRepository.existsByStoreCode(updatedStore.getStoreCode())) {
            throw new DuplicateResourceException(
                "Store with code " + updatedStore.getStoreCode() + " already exists"
            );
        }

        existingStore.setStoreCode(updatedStore.getStoreCode());
        existingStore.setName(updatedStore.getName());
        existingStore.setAddress(updatedStore.getAddress());
        existingStore.setCity(updatedStore.getCity());
        existingStore.setState(updatedStore.getState());
        existingStore.setPincode(updatedStore.getPincode());
        existingStore.setActive(updatedStore.getActive());

        return storeRepository.save(existingStore);
    }

    // Deactivate Store
    public void deactivateStore(Long id) {
        Store store = getStoreById(id);
        store.setActive(false);
        storeRepository.save(store);
    }

    // Activate Store
    public void activateStore(Long id) {
        Store store = getStoreById(id);
        store.setActive(true);
        storeRepository.save(store);
    }
}
