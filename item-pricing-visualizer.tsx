"use client"

import { useState } from "react"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"

export default function ItemPricingVisualizer() {
  const [fuel, setFuel] = useState([100])
  const [xp, setXp] = useState([500])

  // Pricing function based on your formula
  const P_item = (L: number, F: number, XP: number) => {
    const P_base = 50 // Base price
    const fuel_cost_factor = 0.5 // How much Fuel affects the price
    const xp_cost_factor = 0.3 // How much XP affects the price
    const level_scaling_factor = 0.1 // Scaling factor for level progression

    return P_base + F * fuel_cost_factor + XP * xp_cost_factor * Math.pow(1 + level_scaling_factor, L)
  }

  // Generate data for levels 1-20
  const generateData = () => {
    const data = []
    for (let L = 1; L <= 20; L++) {
      const price = P_item(L, fuel[0], xp[0])
      data.push({
        level: L,
        price: Math.round(price * 100) / 100, // Round to 2 decimal places
      })
    }
    return data
  }

  const chartData = generateData()
  const maxPrice = Math.max(...chartData.map((d) => d.price))

  const chartConfig = {
    price: {
      label: "Item Price",
      color: "hsl(var(--chart-1))",
    },
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Item Pricing Visualizer</h1>
        <p className="text-muted-foreground">Visualize how item prices change based on player level, fuel, and XP</p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Fuel Level</CardTitle>
            <CardDescription>Adjust the fuel parameter (0-200)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Fuel: {fuel[0]}</Label>
              <Slider value={fuel} onValueChange={setFuel} max={200} min={0} step={10} className="w-full" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">XP Level</CardTitle>
            <CardDescription>Adjust the XP parameter (0-1000)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>XP: {xp[0]}</Label>
              <Slider value={xp} onValueChange={setXp} max={1000} min={0} step={50} className="w-full" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Item Price vs Player Level</CardTitle>
          <CardDescription>Price formula: P_base + (F × 0.5) + (XP × 0.3) × (1.1)^L</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{
                  top: 20,
                  right: 30,
                  left: 20,
                  bottom: 20,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" label={{ value: "Player Level", position: "insideBottom", offset: -10 }} />
                <YAxis
                  label={{ value: "Item Price", angle: -90, position: "insideLeft" }}
                  domain={[0, maxPrice * 1.1]}
                />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, "Price"]}
                  labelFormatter={(label) => `Level ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="var(--color-price)"
                  strokeWidth={3}
                  dot={{ fill: "var(--color-price)", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: "var(--color-price)", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Current Values Display */}
      <Card>
        <CardHeader>
          <CardTitle>Current Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Base Price</p>
              <p className="text-2xl font-bold">$50</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Fuel</p>
              <p className="text-2xl font-bold">{fuel[0]}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">XP</p>
              <p className="text-2xl font-bold">{xp[0]}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Level 20 Price</p>
              <p className="text-2xl font-bold text-primary">${P_item(20, fuel[0], xp[0]).toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
