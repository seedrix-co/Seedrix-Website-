import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import BrandKit from "@/pages/BrandKit";
import Editor from "@/pages/Editor";
import Profile from "@/pages/Profile";
import ContactChapter from "@/sections/ContactChapter";
import { FOUNDER } from "@/data/site";

const SANJI = { name: FOUNDER.name, role: FOUNDER.role, study: FOUNDER.study, email: FOUNDER.email, phone: FOUNDER.phone };
const ASAN = { name: "Asan Egodagamage", role: "Co-Founder", email: "asan@seedrix.co", phone: "+971 54 317 8016" };

function ContactPage() {
  return <div className="page-pad"><ContactChapter /></div>;
}

function NotFound() {
  return (
    <section className="page wrap" style={{ minHeight: "70svh" }}>
      <h1 className="page-title"><span className="thin">This page</span><br />doesn't exist.</h1>
      <p className="lede">The link may be old. Start from the homepage or tell us what you were looking for.</p>
      <div className="row-btns">
        <Link to="/" className="btn btn-mint">Go to the homepage</Link>
        <Link to="/contact" className="btn btn-ghost">Contact us</Link>
      </div>
    </section>
  );
}

export function AppRoutes() {
  return (
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="brand-kit" element={<BrandKit />} />
          <Route path="editor" element={<Editor />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="waitlist" element={<Editor />} />
          <Route path="works" element={<Home />} />
          <Route path="about" element={<Home />} />
          <Route path="sanji" element={<Profile person={SANJI} />} />
          <Route path="asan" element={<Profile person={ASAN} />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
