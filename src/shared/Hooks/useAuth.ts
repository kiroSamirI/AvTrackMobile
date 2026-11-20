import { useContext } from "react";
import { AuthContext } from "utils/context/authContext/AuthContext";

const useAuth = () => {
  const auth = useContext(AuthContext);
  return auth;
};

export { useAuth };
