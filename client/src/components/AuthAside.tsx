import { Link } from 'react-router-dom';
import BikeStage from './BikeStage';
import BrandMark from './BrandMark';

/** Brand panel shown beside the sign-in and registration forms. */
const AuthAside = () => (
  <aside className="auth-aside on-ink">
    <Link to="/" className="brand" aria-label="Traffic Management, home">
      <BrandMark />
      <span>Traffic Management</span>
    </Link>

    <div className="auth-stage">
      <div className="auth-glow" aria-hidden="true" />
      <BikeStage speed={9} startFrame={88} scale={1} cy={0.5} shadow="rgba(0, 0, 0, 0.6)" />
    </div>

    <div className="auth-aside-copy">
      <p className="mono">Officer &amp; owner portals</p>
      <h2>
        Every rule.
        <br />
        <span>On record.</span>
      </h2>
    </div>
  </aside>
);

export default AuthAside;
