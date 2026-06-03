import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function VerifiedRoute({ role, children }) {
  const { verifiedUser } = useAuth();

  if (!verifiedUser || verifiedUser.role !== role) {
    return <Navigate to={`/verify/${role}`} replace />;
  }

  return children;
}

export default VerifiedRoute;
