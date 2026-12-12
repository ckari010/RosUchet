import Consumption from "../charts/Consumption";
import Breakdown from "../charts/Breakdown";
import { View } from "../charts/types";
import Metrics from "./Metrics";
import Limit from "./Limit";
export default function Overview(props: View) {
  const { data, go } = props;
  return (
    <>
      <Metrics data={data} />
      <section className="plots">
        <Consumption {...props} rows={data.rows} daily />
        <Breakdown {...props} rows={data.rows} />
      </section>
      <Limit data={data} go={go} />
    </>
  );
}
