import TopRightActions from './TopRightActions.astro';

export default {
    component: TopRightActions,
};

/**
 * Default: No PDF URL set (component shows nothing)
 * This is the typical production state when PDF download is not configured
 */
export const Default = {
    args: {},
};

/**
 * WithPdfUrl: PDF URL is set via environment variable
 * To see the download button, set PUBLIC_PDF_DOWNLOAD_URL in .env
 * 
 * Note: This story demonstrates the component's behavior when the PDF URL
 * environment variable is configured. The component conditionally renders
 * the download button only when pdfUrl is set.
 */
export const WithPdfUrl = {
    args: {},
};

