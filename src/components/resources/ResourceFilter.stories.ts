import ResourceFilter from './ResourceFilter.astro';

export default {
    component: ResourceFilter,
};

export const Default = {
    args: {
        selectedType: 'all',
    },
};

export const BlogPostSelected = {
    args: {
        selectedType: 'blog_post',
    },
};

export const VideoSelected = {
    args: {
        selectedType: 'youtube_episode',
    },
};

export const PodcastSelected = {
    args: {
        selectedType: 'audio_podcast',
    },
};

export const DocumentationSelected = {
    args: {
        selectedType: 'documentation',
    },
};

