// frontend/src/services/apiEndpoints.js

// Central list of public (unauthenticated) API endpoints for the GAG website.
// Mirrors the routes exposed by router-lambda/src/routes/publicRouter.js.

export const PUBLIC_ENDPOINTS = {
  BLOGS: "/public/blogs",
  BLOG_DETAIL: (id) => `/public/blogs/${id}`,
  CALENDAR: "/public/calendar"
};
