import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { useSecurity } from "@/contexts/SecurityContext";

const COLORS = [
  "hsl(0, 72%, 51%)",
  "hsl(38, 92%, 50%)",
  "hsl(220, 9%, 46%)",
  "hsl(262, 83%, 58%)",
  "hsl(142, 76%, 36%)",
  "hsl(199, 89%, 48%)"
];

export function ThreatDistributionChart() {
  const { threatDistribution } = useSecurity();
  
  const data = threatDistribution.map((item, index) => ({
    ...item,
    color: COLORS[index % COLORS.length]
  }));
  
  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="text-section-header text-foreground">Threat Distribution</h3>
        <p className="text-metadata">Last 30 days</p>
        <div className="mt-4 h-48 flex items-center justify-center text-muted-foreground text-sm">
          No threats detected
        </div>
      </div>
    );
  }
  
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="text-section-header text-foreground">Threat Distribution</h3>
      <p className="text-metadata">Last 30 days</p>
      <div className="mt-4 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(0, 0%, 100%)",
                border: "1px solid hsl(220, 13%, 91%)",
                borderRadius: "6px",
                fontSize: "12px",
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value) => (
                <span className="text-xs text-muted-foreground">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
