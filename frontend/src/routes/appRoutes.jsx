// frontend/src/routes/appRoutes.jsx
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "../components/layout/layout";

import Home from "../pages/home/home";
import Events from "../pages/calendar/calendar";
import Media from "../pages/media/media";

import Blogs from "../pages/blogs/blogs";
import BlogView from "../pages/blogs/view/blogView";

import About from "../pages/about-us/about";
import Journey from "../pages/about-us/journey";
import Leadership from "../pages/about-us/leadership";

import Gallery from "../pages/gallery/gallery";

import Give from "../pages/give/give";

import Contact from "../pages/contact-us/contact";

import ComingSoon from "../pages/coming-soon/comingSoon";
import NotFound from "../pages/not-found/notFound";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/home" replace />} />

        <Route path="/home" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/media" element={<Media />} />

        {/* Blogs */}
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/:id" element={<BlogView />} />

        {/* About Us */}
        <Route path="/about-us" element={<About />} />
        <Route path="/about-us/journey" element={<Journey />} />
        <Route path="/about-us/leadership" element={<Leadership />} />

        {/* Gallery */}
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/gallery/:tab" element={<Gallery />} />
        <Route path="/gallery/:tab/:eventSlug" element={<Gallery />} />

        {/* Give */}
        <Route path="/donations" element={<Give />} />

        {/* Contact */}
        <Route path="/contact-us" element={<Contact />} />
      </Route>

      <Route path="/coming-soon" element={<ComingSoon />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
