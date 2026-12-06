// import { Chart } from "../../assets/icons";
import data from "../../lib/data.json";

type Props = {
  value: string | number;
  high: string | number;
  low: string | number;
  degree: string | number;
  onClick: (v: any) => void;
};

export default function averages({
  value,
  high,
  low,
  degree,
  onClick = () => {},
}: Props) {
  return (
    <div
      className={`w-full h-full flex flex-col text-white cursor-pointer backdrop-blur-md rounded-xl`}
      onClick={onClick}
    >
      <span
        className={`sticky top-0 flex gap-2 items-center px-4 py-3 text-sm backdrop-brightness-50 bg-default/5 backdrop-blur-md text-white/80 rounded-t-xl`}
      >
        {/* <Chart fill={fill} /> */}
        {data.averages.toUpperCase()}
      </span>

      <div
        className={`w-full h-full flex flex-col justify-between backdrop-brightness-50 bg-default/5 backdrop-blur-md rounded-b-xl p-4 pt-0`}
      >
        <span className="text-3xl">
          {value}
          {degree}
        </span>

        <div className="flex items-center justify-between">
          <div className={`flex flex-col text-white/80`}>
            <span>Today</span>
            <span>Average</span>
          </div>
          <div className="flex flex-col items-center justify-between">
            <span>{`H:${high}${degree}`}</span>
            <span>{`L:${low}${degree}`}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
