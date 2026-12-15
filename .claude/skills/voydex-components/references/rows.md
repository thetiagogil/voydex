# Rows, lists and toolbars

| Job                                                       | Component                               | Variants and sizes                                                      | Never                             |
| --------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------- | --------------------------------- |
| A setting and its control                                 | `SettingsRow`                           | Words on the left, a button, switch, chips or pending marker at the end | A hand-built flex row in Settings |
| A setting that is on or off                               | `SettingsSwitchRow`                     | The row's words name the switch                                         | A `Switch` in a row by hand       |
| A Settings card of choices that saves                     | `SettingsChoiceSection`                 | Saves with a toast or a card error                                      | Its own save logic                |
| Unsaved changes in a section                              | `UnsavedChangesFooter`                  | Shown only while there are changes, along the card's bottom             | A floating Save button            |
| A page's list of links (You, Settings)                    | `PageRows`, `PageRow`, `PageRowContent` | Icon, title, a line under it                                            | A hand-built list of links        |
| A list's search, filters and order                        | `Toolbar`, `ToolbarGroup`               | One white pill; `nowrap` for a one-line bar                             | A hand-built row of controls      |
| A list's toolbar that folds into a sheet on small screens | `FilterToolbar`, `FilterSheetRow`       | The Filters button counts what is set                                   | A second filters sheet            |
| The controls inside a filter bar                          | `FilterBarControls`                     | Makes every field, select and segment inside 36px                       | Heights set per control           |
| A list's search and filters that fold under the head      | `ListFilters`, `ListBand`               | The fold from 768px, a pinned search on phones                          | Another fold for filters          |
| "Showing X of Y"                                          | `FilterResultsLine`                     | Says when the order or grouping is changed                              | A count typed by hand             |
| A long list that grows on scroll                          | `LoadMoreTrigger`                       | Asks for the next batch near the view                                   | Paging buttons                    |
| A heading over a range of a list                          | `RangeHeading`                          | Count line and quiet actions such as Mark all                           | A hand-built list heading         |
