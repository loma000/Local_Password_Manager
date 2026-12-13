import { useAuth } from "./context/AuthContext";
import { LoginAndRegister } from "./page/loginandregister";
import { Vault } from "./page/Vault";

export const App = () => {
  const { token } = useAuth();
  return token ? <Vault token={token} /> : <LoginAndRegister />;
};
