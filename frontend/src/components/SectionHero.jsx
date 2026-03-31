import { NavLink } from "react-router-dom";

export function SectionHero({ eyebrow, title, description, tabs = [], action }) {
  return (
    <section className="section-hero">
      <div className="section-hero__head">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        {action && <div className="section-hero__action">{action}</div>}
      </div>

      {tabs.length > 0 && (
        <div className="section-tabs">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              end={tab.end}
              to={tab.to}
              className={({ isActive }) =>
                isActive ? "section-tab section-tab--active" : "section-tab"
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </div>
      )}
    </section>
  );
}
