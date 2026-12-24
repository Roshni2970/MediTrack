import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { PillIcon, HomeIcon, ListIcon, PlusIcon, LogoutIcon } from "./Icons.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

// Glass sidebar navigation on desktop, top bar + bottom bar on mobile.
function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function handleAllMedicines(event) {
    event.preventDefault();
    if (location.pathname !== "/dashboard") {
      navigate("/dashboard", { state: { scrollTo: "all-medicines" } });
      return;
    }
    const section = document.getElementById("all-medicines");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  }

  const firstLetter = user && user.name ? user.name.charAt(0).toUpperCase() : "?";

  function linkClass({ isActive }) {
    return isActive ? "side-link active" : "side-link";
  }

  function bottomLinkClass({ isActive }) {
    return isActive ? "nav-item active" : "nav-item";
  }

  return (
    <>
      {/* Desktop glass sidebar */}
      <aside className="sidebar glass" aria-label="Main">
        <Link to="/" className="brand">
          <PillIcon size={24} />
          <span className="brand-name">MediTrack</span>
        </Link>

        <nav className="sidebar-nav">
          {token ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                <HomeIcon size={20} />
                <span>Today</span>
              </NavLink>
              <a
                href="#all-medicines"
                className="side-link"
                onClick={handleAllMedicines}
              >
                <ListIcon size={20} />
                <span>All medicines</span>
              </a>
              <NavLink to="/add-medicine" className={linkClass}>
                <PlusIcon size={20} />
                <span>Add medicine</span>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                <span>Log in</span>
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                <span>Register</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div className="user-chip">
              <span className="avatar">{firstLetter}</span>
              <div className="user-meta">
                <span className="user-name">{user.name}</span>
                <span className="user-email">{user.email}</span>
              </div>
            </div>
          )}

          <div className="sidebar-actions">
            <ThemeToggle showLabel={true} />
          </div>

          {token && (
            <button type="button" className="side-link" onClick={handleLogout}>
              <LogoutIcon size={20} />
              <span>Log out</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile glass top bar */}
      <header className="mobile-topbar glass">
        <Link to="/" className="brand">
          <PillIcon size={22} />
          <span className="brand-name">MediTrack</span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Mobile glass bottom nav */}
      {token && (
        <nav className="bottom-nav" aria-label="Mobile">
          <NavLink to="/dashboard" className={bottomLinkClass}>
            <HomeIcon size={21} />
            <span>Today</span>
          </NavLink>
          <a
            href="#all-medicines"
            className="nav-item"
            onClick={handleAllMedicines}
          >
            <ListIcon size={21} />
            <span>All</span>
          </a>
          <NavLink to="/add-medicine" className="bottom-add" aria-label="Add medicine">
            <PlusIcon size={24} />
          </NavLink>
          <button type="button" className="nav-item" onClick={handleLogout}>
            <LogoutIcon size={21} />
            <span>Log out</span>
          </button>
        </nav>
      )}
    </>
  );
}

export default Navbar;
