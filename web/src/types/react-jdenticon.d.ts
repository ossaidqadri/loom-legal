declare module "react-jdenticon" {
  import { CSSProperties } from "react";

  interface JdenticonProps {
    value: string;
    size?: string | number;
    style?: CSSProperties;
  }

  const Jdenticon: React.FC<JdenticonProps>;
  export default Jdenticon;
}
