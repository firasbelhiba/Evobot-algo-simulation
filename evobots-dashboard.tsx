"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Save, RotateCcw, TrendingUp, Crown, Zap, Star } from "lucide-react"
import { XAxis, YAxis, CartesianGrid, ResponsiveContainer, Area, AreaChart } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface PricingParams {
  basePrice: number
  levelScalingFactor: number
  rankScalingFactor: number
  purchaseScalingFactor: number
}

interface PlayerInputs {
  level: number
  rank: number
  purchases: number
}

interface XPParams {
  baseXP: number
  levelScalingFactor: number
}

// Define rank names for better UX
const RANK_NAMES = [
  "Unranked",
  "Bronze I",
  "Bronze II",
  "Silver I",
  "Silver II",
  "Gold I",
  "Gold II",
  "Platinum I",
  "Platinum II",
  "Diamond",
  "Master",
]

export default function EvobotsDashboard() {
  // Pricing parameters
  const [params, setParams] = useState<PricingParams>({
    basePrice: 50,
    levelScalingFactor: 0.05,
    rankScalingFactor: 0.1,
    purchaseScalingFactor: 0.05,
  })

  // Player inputs
  const [inputs, setInputs] = useState<PlayerInputs>({
    level: 10,
    rank: 1,
    purchases: 3,
  })

  // XP calculation parameters
  const [xpParams, setXpParams] = useState<XPParams>({
    baseXP: 10,
    levelScalingFactor: 0.05,
  })

  // XP level input
  const [xpLevel, setXpLevel] = useState<number>(1)

  // Calculated values
  const [finalPrice, setFinalPrice] = useState<number>(0)
  const [earnedXP, setEarnedXP] = useState<number>(0)

  // Updated calculatePrice function using your exact rank-based formula
  const calculatePrice = (params: PricingParams, inputs: PlayerInputs): number => {
    const { basePrice, levelScalingFactor, rankScalingFactor, purchaseScalingFactor } = params
    const { level, rank, purchases } = inputs

    // Your exact formula: P_item(L,R,M) = P_base × (1 + level_scaling_factor)^L × (1 + rank_scaling_factor)^R × (1 + purchase_scaling_factor)^M
    const result =
      basePrice *
      Math.pow(1 + levelScalingFactor, level) *
      Math.pow(1 + rankScalingFactor, rank) *
      Math.pow(1 + purchaseScalingFactor, purchases)

    // Safety check for infinity or NaN
    if (!isFinite(result) || isNaN(result)) {
      return basePrice
    }

    return result
  }

  // XP calculation function using your exact formula
  const calculateXP = (level: number, params: XPParams): number => {
    const { baseXP, levelScalingFactor } = params

    // Your exact formula: XP_earned = XP_base * (1 + level_scaling_factor)^level
    const result = baseXP * Math.pow(1 + levelScalingFactor, level)

    // Safety check for infinity or NaN
    if (!isFinite(result) || isNaN(result)) {
      return baseXP
    }

    return result
  }

  // Generate chart data for pricing visualization
  const generatePriceChartData = () => {
    const data = []
    for (let level = 1; level <= 50; level++) {
      const price = calculatePrice(params, { ...inputs, level })
      data.push({
        level,
        price: Math.round(price),
        formattedPrice: price.toLocaleString(),
      })
    }
    return data
  }

  // Generate chart data for XP visualization
  const generateXPChartData = () => {
    const data = []
    for (let level = 1; level <= 50; level++) {
      const xp = calculateXP(level, xpParams)
      data.push({
        level,
        xp: Math.round(xp * 100) / 100, // Round to 2 decimal places
        formattedXP: xp.toFixed(2),
      })
    }
    return data
  }

  const priceChartData = generatePriceChartData()
  const xpChartData = generateXPChartData()

  const priceChartConfig = {
    price: {
      label: "Item Price",
      color: "hsl(var(--chart-1))",
    },
  }

  const xpChartConfig = {
    xp: {
      label: "XP Earned",
      color: "hsl(var(--chart-2))",
    },
  }

  // Update calculations whenever parameters change
  useEffect(() => {
    const price = calculatePrice(params, inputs)
    setFinalPrice(price)
  }, [params, inputs])

  useEffect(() => {
    const xp = calculateXP(xpLevel, xpParams)
    setEarnedXP(xp)
  }, [xpLevel, xpParams])

  // Reset functions
  const resetPricingToDefaults = () => {
    setParams({
      basePrice: 50,
      levelScalingFactor: 0.05,
      rankScalingFactor: 0.1,
      purchaseScalingFactor: 0.05,
    })
    setInputs({
      level: 10,
      rank: 1,
      purchases: 3,
    })
  }

  const resetXPToDefaults = () => {
    setXpParams({
      baseXP: 10,
      levelScalingFactor: 0.05,
    })
    setXpLevel(1)
  }

  // Calculate individual contributions for pricing
  const levelContribution = params.basePrice * Math.pow(1 + params.levelScalingFactor, inputs.level)
  const rankMultiplier = Math.pow(1 + params.rankScalingFactor, inputs.rank)
  const purchaseMultiplier = Math.pow(1 + params.purchaseScalingFactor, inputs.purchases)

  // Get rank color based on rank value
  const getRankColor = (rank: number) => {
    if (rank <= 2) return "text-amber-600" // Bronze
    if (rank <= 4) return "text-gray-500" // Silver
    if (rank <= 6) return "text-yellow-500" // Gold
    if (rank <= 8) return "text-cyan-500" // Platinum
    if (rank === 9) return "text-blue-600" // Diamond
    return "text-purple-600" // Master
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Evobots Game Economy Dashboard
        </h1>
        <p className="text-muted-foreground text-lg">Complete pricing and XP calculation system</p>
      </div>

      {/* Tabbed Interface */}
      <Tabs defaultValue="pricing" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pricing" className="flex items-center gap-2">
            <Crown className="w-4 h-4" />
            Rank-Based Pricing
          </TabsTrigger>
          <TabsTrigger value="xp" className="flex items-center gap-2">
            <Star className="w-4 h-4" />
            XP Calculation
          </TabsTrigger>
        </TabsList>

        {/* Pricing Tab */}
        <TabsContent value="pricing" className="space-y-6">
          {/* Price Display */}
          <Card className="border-2 border-primary/20">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Current Item Price</CardTitle>
              <div className="text-6xl font-bold text-primary mt-4">
                {finalPrice.toLocaleString("en-US", {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                })}
                <span className="text-2xl ml-2 text-muted-foreground">Fuel</span>
              </div>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Crown className={`w-5 h-5 ${getRankColor(inputs.rank)}`} />
                <Badge variant="secondary" className="text-sm">
                  {RANK_NAMES[inputs.rank]} • Level {inputs.level}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* Price Curve Visualization */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Price Curve Visualization
              </CardTitle>
              <CardDescription>
                See how the item price changes across different player levels (keeping Rank: {RANK_NAMES[inputs.rank]}{" "}
                and Purchases: {inputs.purchases} constant)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={priceChartConfig} className="min-h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={priceChartData}
                    margin={{
                      top: 20,
                      right: 30,
                      left: 20,
                      bottom: 20,
                    }}
                  >
                    <defs>
                      <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-price)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-price)" stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis
                      dataKey="level"
                      label={{ value: "Player Level", position: "insideBottom", offset: -10 }}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      label={{ value: "Item Price (Fuel)", angle: -90, position: "insideLeft" }}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => value.toLocaleString()}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      formatter={(value: number) => [`${value.toLocaleString()} Fuel`, "Price"]}
                      labelFormatter={(label) => `Level ${label}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke="var(--color-price)"
                      strokeWidth={3}
                      fill="url(#priceGradient)"
                      dot={{ fill: "var(--color-price)", strokeWidth: 2, r: 3 }}
                      activeDot={{ r: 6, stroke: "var(--color-price)", strokeWidth: 2, fill: "white" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>

              {/* Chart insights */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Level 1 Price</p>
                  <p className="text-lg font-bold text-green-600">
                    {calculatePrice(params, { ...inputs, level: 1 }).toLocaleString()} Fuel
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Current Level ({inputs.level}) Price</p>
                  <p className="text-lg font-bold text-primary">{finalPrice.toLocaleString()} Fuel</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Level 50 Price</p>
                  <p className="text-lg font-bold text-red-600">
                    {calculatePrice(params, { ...inputs, level: 50 }).toLocaleString()} Fuel
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Parameter Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  Scaling Parameters
                </CardTitle>
                <CardDescription>Adjust how each factor affects the final price</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Base Price */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Base Price: {params.basePrice} Fuel</Label>
                  <Slider
                    value={[params.basePrice]}
                    onValueChange={(value) => setParams({ ...params, basePrice: value[0] })}
                    max={200}
                    min={10}
                    step={5}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">Initial price for the item</p>
                </div>

                <Separator />

                {/* Level Scaling Factor */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Level Scaling Factor: {params.levelScalingFactor.toFixed(3)}
                  </Label>
                  <Slider
                    value={[params.levelScalingFactor]}
                    onValueChange={(value) => setParams({ ...params, levelScalingFactor: value[0] })}
                    max={0.2}
                    min={0.01}
                    step={0.005}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">How much price grows per level</p>
                </div>

                {/* Rank Scaling Factor */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Rank Scaling Factor: {params.rankScalingFactor.toFixed(3)}
                  </Label>
                  <Slider
                    value={[params.rankScalingFactor]}
                    onValueChange={(value) => setParams({ ...params, rankScalingFactor: value[0] })}
                    max={0.3}
                    min={0.01}
                    step={0.01}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">How much rank increases the price</p>
                </div>

                {/* Purchase Scaling Factor */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Purchase Scaling Factor: {params.purchaseScalingFactor.toFixed(3)}
                  </Label>
                  <Slider
                    value={[params.purchaseScalingFactor]}
                    onValueChange={(value) => setParams({ ...params, purchaseScalingFactor: value[0] })}
                    max={0.2}
                    min={0.01}
                    step={0.005}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">How much each purchase increases price</p>
                </div>
              </CardContent>
            </Card>

            {/* Player Inputs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  Player Inputs
                </CardTitle>
                <CardDescription>Enter the current player values</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Level Input */}
                <div className="space-y-2">
                  <Label htmlFor="level" className="text-sm font-medium">
                    Level (L): {inputs.level}
                  </Label>
                  <div className="flex gap-2">
                    <Slider
                      value={[inputs.level]}
                      onValueChange={(value) => setInputs({ ...inputs, level: value[0] })}
                      max={50}
                      min={1}
                      step={1}
                      className="flex-1"
                    />
                    <Input
                      id="level"
                      type="number"
                      value={inputs.level}
                      onChange={(e) => setInputs({ ...inputs, level: Number.parseInt(e.target.value) || 1 })}
                      min={1}
                      max={50}
                      className="w-20"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Current level of the player (1-50)</p>
                </div>

                <Separator />

                {/* Rank Input */}
                <div className="space-y-2">
                  <Label htmlFor="rank" className="text-sm font-medium flex items-center gap-2">
                    <Crown className={`w-4 h-4 ${getRankColor(inputs.rank)}`} />
                    Rank (R): {RANK_NAMES[inputs.rank]}
                  </Label>
                  <div className="flex gap-2">
                    <Slider
                      value={[inputs.rank]}
                      onValueChange={(value) => setInputs({ ...inputs, rank: value[0] })}
                      max={10}
                      min={1}
                      step={1}
                      className="flex-1"
                    />
                    <Input
                      id="rank"
                      type="number"
                      value={inputs.rank}
                      onChange={(e) =>
                        setInputs({ ...inputs, rank: Math.min(10, Math.max(1, Number.parseInt(e.target.value) || 1)) })
                      }
                      min={1}
                      max={10}
                      className="w-20"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Player rank from 1 (Bronze I) to 10 (Master)</p>

                  {/* Rank progression display - make it clickable */}
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    {RANK_NAMES.slice(1).map((rankName, index) => (
                      <button
                        key={index + 1}
                        onClick={() => setInputs({ ...inputs, rank: index + 1 })}
                        className={`p-2 rounded text-center transition-all hover:scale-105 ${
                          inputs.rank === index + 1
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "bg-muted hover:bg-muted/80 cursor-pointer"
                        }`}
                      >
                        <div className="font-medium">{index + 1}</div>
                        <div className="text-xs">{rankName}</div>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">💡 Click on any rank above to select it quickly</p>
                </div>

                {/* Purchases Input */}
                <div className="space-y-2">
                  <Label htmlFor="purchases" className="text-sm font-medium">
                    Number of Purchases (M): {inputs.purchases}
                  </Label>
                  <div className="flex gap-2">
                    <Slider
                      value={[inputs.purchases]}
                      onValueChange={(value) => setInputs({ ...inputs, purchases: value[0] })}
                      max={100}
                      min={1}
                      step={1}
                      className="flex-1"
                    />
                    <Input
                      id="purchases"
                      type="number"
                      value={inputs.purchases}
                      onChange={(e) => setInputs({ ...inputs, purchases: Number.parseInt(e.target.value) || 1 })}
                      min={1}
                      max={1000}
                      className="w-20"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Number of purchases made (1-100+)</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Formula and Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Formula Display */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing Formula</CardTitle>
                <CardDescription>Mathematical breakdown of the rank-based calculation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                  <div className="text-center space-y-2">
                    <div>
                      P<sub>item</sub>(L, R, M) =
                    </div>
                    <div>
                      P<sub>base</sub> × (1 + level_factor)<sup>L</sup> ×
                    </div>
                    <div>
                      (1 + rank_factor)<sup>R</sup> × (1 + purchase_factor)<sup>M</sup>
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Base Price:</span>
                    <span className="font-mono">{params.basePrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Level Factor:</span>
                    <span className="font-mono">{params.levelScalingFactor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rank Factor:</span>
                    <span className="font-mono">{params.rankScalingFactor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Purchase Factor:</span>
                    <span className="font-mono">{params.purchaseScalingFactor}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Price Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Price Breakdown</CardTitle>
                <CardDescription>How each factor contributes to the final price</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Base Price:</span>
                    <Badge variant="outline">{params.basePrice} Fuel</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">
                      Level Multiplier (×{Math.pow(1 + params.levelScalingFactor, inputs.level).toFixed(2)}):
                    </span>
                    <Badge variant="outline">{levelContribution.toLocaleString()} Fuel</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Rank Multiplier (×{rankMultiplier.toFixed(2)}):</span>
                    <Badge variant="outline">×{rankMultiplier.toFixed(2)}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Purchase Multiplier (×{purchaseMultiplier.toFixed(2)}):</span>
                    <Badge variant="outline">×{purchaseMultiplier.toFixed(2)}</Badge>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Current Rank:</span>
                    <Badge variant="secondary" className={getRankColor(inputs.rank)}>
                      <Crown className="w-3 h-3 mr-1" />
                      {RANK_NAMES[inputs.rank]}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center font-bold">
                    <span>Final Price:</span>
                    <Badge className="text-lg px-3 py-1">{finalPrice.toLocaleString()} Fuel</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            <Button onClick={resetPricingToDefaults} variant="outline" className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              Reset to Defaults
            </Button>
            <Button className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save Configuration
            </Button>
          </div>
        </TabsContent>

        {/* XP Tab */}
        <TabsContent value="xp" className="space-y-6">
          {/* XP Display */}
          <Card className="border-2 border-green-500/20">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">XP Earned</CardTitle>
              <div className="text-6xl font-bold text-green-600 mt-4">
                {earnedXP.toFixed(2)}
                <span className="text-2xl ml-2 text-muted-foreground">XP</span>
              </div>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                <Badge variant="secondary" className="text-sm">
                  Level {xpLevel} Item
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* XP Curve Visualization */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                XP Curve Visualization
              </CardTitle>
              <CardDescription>See how XP earned changes across different item levels</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={xpChartConfig} className="min-h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={xpChartData}
                    margin={{
                      top: 20,
                      right: 30,
                      left: 20,
                      bottom: 20,
                    }}
                  >
                    <defs>
                      <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-xp)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-xp)" stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis
                      dataKey="level"
                      label={{ value: "Item Level", position: "insideBottom", offset: -10 }}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      label={{ value: "XP Earned", angle: -90, position: "insideLeft" }}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => value.toFixed(1)}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      formatter={(value: number) => [`${value.toFixed(2)} XP`, "XP Earned"]}
                      labelFormatter={(label) => `Level ${label}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="xp"
                      stroke="var(--color-xp)"
                      strokeWidth={3}
                      fill="url(#xpGradient)"
                      dot={{ fill: "var(--color-xp)", strokeWidth: 2, r: 3 }}
                      activeDot={{ r: 6, stroke: "var(--color-xp)", strokeWidth: 2, fill: "white" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>

              {/* XP Chart insights */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Level 1 XP</p>
                  <p className="text-lg font-bold text-green-600">{calculateXP(1, xpParams).toFixed(2)} XP</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Current Level ({xpLevel}) XP</p>
                  <p className="text-lg font-bold text-primary">{earnedXP.toFixed(2)} XP</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Level 50 XP</p>
                  <p className="text-lg font-bold text-blue-600">{calculateXP(50, xpParams).toFixed(2)} XP</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* XP Parameters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  XP Parameters
                </CardTitle>
                <CardDescription>Adjust how XP is calculated based on item level</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Base XP */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Base XP: {xpParams.baseXP}</Label>
                  <Slider
                    value={[xpParams.baseXP]}
                    onValueChange={(value) => setXpParams({ ...xpParams, baseXP: value[0] })}
                    max={50}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">Base XP earned for level 1 items</p>
                </div>

                <Separator />

                {/* Level Scaling Factor */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Level Scaling Factor: {xpParams.levelScalingFactor.toFixed(3)}
                  </Label>
                  <Slider
                    value={[xpParams.levelScalingFactor]}
                    onValueChange={(value) => setXpParams({ ...xpParams, levelScalingFactor: value[0] })}
                    max={0.2}
                    min={0.01}
                    step={0.005}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">How much XP grows per item level</p>
                </div>
              </CardContent>
            </Card>

            {/* XP Input */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  Item Level Input
                </CardTitle>
                <CardDescription>Enter the item level to calculate XP earned</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Level Input */}
                <div className="space-y-2">
                  <Label htmlFor="xpLevel" className="text-sm font-medium">
                    Item Level: {xpLevel}
                  </Label>
                  <div className="flex gap-2">
                    <Slider
                      value={[xpLevel]}
                      onValueChange={(value) => setXpLevel(value[0])}
                      max={50}
                      min={1}
                      step={1}
                      className="flex-1"
                    />
                    <Input
                      id="xpLevel"
                      type="number"
                      value={xpLevel}
                      onChange={(e) => setXpLevel(Number.parseInt(e.target.value) || 1)}
                      min={1}
                      max={50}
                      className="w-20"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Level of the item (1-50)</p>
                </div>

                {/* XP Calculation Display */}
                <div className="space-y-4 p-4 bg-muted rounded-lg">
                  <h4 className="font-medium">Calculation Breakdown:</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Base XP:</span>
                      <span className="font-mono">{xpParams.baseXP}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Level Multiplier:</span>
                      <span className="font-mono">
                        ×{Math.pow(1 + xpParams.levelScalingFactor, xpLevel).toFixed(3)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold">
                      <span>Total XP:</span>
                      <span className="font-mono text-green-600">{earnedXP.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* XP Formula Display */}
          <Card>
            <CardHeader>
              <CardTitle>XP Formula</CardTitle>
              <CardDescription>Mathematical breakdown of the XP calculation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                <div className="text-center space-y-2">
                  <div>
                    XP<sub>earned</sub> = XP<sub>base</sub> × (1 + level_scaling_factor)<sup>level</sup>
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Base XP:</span>
                  <span className="font-mono">{xpParams.baseXP}</span>
                </div>
                <div className="flex justify-between">
                  <span>Level Scaling Factor:</span>
                  <span className="font-mono">{xpParams.levelScalingFactor}</span>
                </div>
                <div className="flex justify-between">
                  <span>Current Item Level:</span>
                  <span className="font-mono">{xpLevel}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold">
                  <span>XP Earned:</span>
                  <span className="font-mono text-green-600">{earnedXP.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* XP Action Buttons */}
          <div className="flex justify-center gap-4">
            <Button onClick={resetXPToDefaults} variant="outline" className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              Reset to Defaults
            </Button>
            <Button className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save Configuration
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
