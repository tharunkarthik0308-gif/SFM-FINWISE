package com.smartfinancemanager.controller;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.env.MockEnvironment;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;

class IntegrationTestCleanerTest {

    @Test
    void verifyDatabaseName_allowsOnlyDedicatedTestDatabase() {
        assertThatCode(() -> IntegrationTestCleaner.verifyDatabaseName("smart_finance_manager_test"))
                .doesNotThrowAnyException();

        assertThatThrownBy(() -> IntegrationTestCleaner.verifyDatabaseName("smart_finance_manager"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("smart_finance_manager_test");

        assertThatThrownBy(() -> IntegrationTestCleaner.verifyDatabaseName(null))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("smart_finance_manager_test");
    }

    @Test
    void assertIsolatedTestDatabase_abortsIfTestProfileIsNotActive() {
        MockEnvironment env = new MockEnvironment().withProperty("spring.profiles.active", "default");
        IntegrationTestCleaner cleaner = new IntegrationTestCleaner(
                null, null, null, null, null, null, null, null, null, null,
                mock(JdbcTemplate.class),
                env
        );

        assertThatThrownBy(cleaner::assertIsolatedTestDatabase)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("profile is not active");
    }
}
