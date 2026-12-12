Feature: Switchforge independent exploratory QA

  Scenario: Browse the tool directory
    Given I open "http://127.0.0.1:4173/tools/"
    When I select "PDF & Documents" in "Category"
    And I select "Full tools" in "Tool type"
    And I enter "merge pdf" in "Filter tools"
    Then I should see "Merge PDF"

  Scenario: Edit JSON without changing a long identifier
    Given I open "http://127.0.0.1:4173/data/json-studio/"
    When I enter '{"id":12345678901234567890,"paid":false}' in "JSON source"
    And I click "Build tree"
    And I select the node '"paid" false'
    And I enter "true" in "Replacement JSON value"
    And I click "Replace selected value"
    Then the JSON source should contain '"id":12345678901234567890'
    And the JSON source should contain '"paid":true'

  Scenario: Edit a CSV and undo the edit
    Given I open "http://127.0.0.1:4173/data/csv-studio/"
    When I click "Load sample"
    And I click "Open in editor"
    And I enter "New name" in "Row 1, column 2"
    And I click "Undo"
    Then the field "Row 1, column 2" should contain "Avery"
