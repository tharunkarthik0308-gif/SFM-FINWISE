package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.CategorizeRequest;
import com.smartfinancemanager.dto.CategorizeResponse;
import com.smartfinancemanager.exception.BadRequestException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CategorisationServiceTest {

    private final CategorisationService service = new CategorisationService();

    @Test
    void categorize_matchesStrongFoodKeywordsWithHighConfidence() {
        CategorizeResponse response = service.categorize(new CategorizeRequest("Swiggy Pizza", "Late night dinner"));

        assertThat(response.suggestedCategory()).isEqualTo("Food & Dining");
        assertThat(response.confidence()).isEqualByComparingTo(new BigDecimal("0.95"));
        assertThat(response.confidenceLevel()).isEqualTo("HIGH");
        assertThat(response.requiresConfirmation()).isFalse();
    }

    @Test
    void categorize_flagsWeakSignalForConfirmation() {
        CategorizeResponse response = service.categorize(new CategorizeRequest("Monthly subscription", null));

        assertThat(response.suggestedCategory()).isEqualTo("Entertainment");
        assertThat(response.confidenceLevel()).isEqualTo("LOW");
        assertThat(response.requiresConfirmation()).isTrue();
    }

    @Test
    void categorize_defaultsToOtherOnTieOrNoMatch() {
        CategorizeResponse noMatch = service.categorize(new CategorizeRequest("Miscellaneous transfer", null));
        assertThat(noMatch.suggestedCategory()).isEqualTo("Other");
        assertThat(noMatch.requiresConfirmation()).isTrue();

        CategorizeResponse tie = service.categorize(new CategorizeRequest("Pizza and Uber", null));
        assertThat(tie.suggestedCategory()).isEqualTo("Other");
        assertThat(tie.confidenceLevel()).isEqualTo("LOW");
        assertThat(tie.requiresConfirmation()).isTrue();
    }

    @Test
    void categorize_rejectsBlankInput() {
        assertThatThrownBy(() -> service.categorize(new CategorizeRequest("   ", "")))
                .isInstanceOf(BadRequestException.class);
    }
}
