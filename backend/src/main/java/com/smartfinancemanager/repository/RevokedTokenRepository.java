package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.RevokedToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;

public interface RevokedTokenRepository extends JpaRepository<RevokedToken, Long> {

    boolean existsByTokenIdOrTokenHash(String tokenId, String tokenHash);

    boolean existsByTokenHash(String tokenHash);

    void deleteByExpiresAtBefore(Instant cutoff);
}
