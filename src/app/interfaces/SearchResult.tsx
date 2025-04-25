/**
 * Interface representing a search result.
 *
 * This interface defines the structure of a search result object, which includes
 * the content of the result and the associated hashtags.
 */
export interface SearchResult {
    /**
     * The content of the search result.
     */
    content: string;

    /**
     * The hashtags associated with the search result.
     */
    hashtags: string;
}