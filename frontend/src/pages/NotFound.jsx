import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{ textAlign:"center", padding:"80px 16px" }}>
      <h1 style={{ fontSize:"48px", fontWeight:700, marginBottom:"8px" }}>404</h1>
      <p style={{ color:"#888", marginBottom:"24px" }}>Page not found</p>
      <Link to="/" style={{ padding:"10px 20px", background:"#111", color:"#fff",
        borderRadius:"8px", textDecoration:"none" }}>
        Go Home
      </Link>
    </div>
  );
}