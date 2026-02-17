import { useEffect, useRef, useState } from 'react'

type FormatType = 'number' | 'count'

interface Row {
	id: string
	label: string
	today: number
	yesterday: number
	weekDay: number
	format: FormatType
	chartData: number[]
}

interface MiniChartProps {
	data: number[]
	color: string
	height?: number
}

const HOURS: string[] = [
	'9:00',
	'10:00',
	'11:00',
	'12:00',
	'13:00',
	'14:00',
	'15:00',
	'16:00',
	'17:00',
	'18:00',
	'19:00',
	'20:00'
]

const generateDayData = (base: number): number[] => {
	const points: number[] = []
	for (let i = 0; i < 12; i++) {
		const variance = (Math.random() - 0.5) * base * 0.4
		points.push(Math.max(0, Math.round(base + variance)))
	}
	return points
}

const rows: Row[] = [
	{
		id: 'cash',
		label: 'Наличные',
		today: 300000,
		yesterday: 300000,
		weekDay: 300000,
		format: 'number',
		chartData: generateDayData(300000)
	},
	{
		id: 'cashless',
		label: 'Безналичный расчет',
		today: 100000,
		yesterday: 100000,
		weekDay: 100000,
		format: 'number',
		chartData: generateDayData(100000)
	},
	{
		id: 'credit',
		label: 'Кредитные карты',
		today: 100521,
		yesterday: 100521,
		weekDay: 100521,
		format: 'number',
		chartData: generateDayData(100521)
	},
	{
		id: 'avg_check',
		label: 'Средний чек, руб',
		today: 1300,
		yesterday: 900,
		weekDay: 900,
		format: 'number',
		chartData: generateDayData(1100)
	},
	{
		id: 'avg_guest',
		label: 'Средний гость, руб',
		today: 1200,
		yesterday: 800,
		weekDay: 800,
		format: 'number',
		chartData: generateDayData(1000)
	},
	{
		id: 'del_after',
		label: 'Удаления из чека (после оплаты), руб',
		today: 1000,
		yesterday: 1100,
		weekDay: 900,
		format: 'number',
		chartData: generateDayData(1000)
	},
	{
		id: 'del_before',
		label: 'Удаления из чека (до оплаты), руб',
		today: 1300,
		yesterday: 1300,
		weekDay: 900,
		format: 'number',
		chartData: generateDayData(1200)
	},
	{
		id: 'checks',
		label: 'Количество чеков',
		today: 34,
		yesterday: 36,
		weekDay: 34,
		format: 'count',
		chartData: generateDayData(35)
	},
	{
		id: 'guests',
		label: 'Количество гостей',
		today: 34,
		yesterday: 36,
		weekDay: 32,
		format: 'count',
		chartData: generateDayData(34)
	}
]

const revenueChartData: number[] = [
	15000, 280000, 370000, 420000, 480000, 500000, 460000, 390000, 440000, 470000,
	495000, 500521
]

function formatNum(n: number, type: FormatType): string | number {
	if (type === 'count') return n
	return n.toLocaleString('ru-RU')
}

function calcDiff(today: number, yesterday: number): number | null {
	if (!yesterday || yesterday === 0) return null
	return Math.round(((today - yesterday) / yesterday) * 100)
}

interface ChartPoint {
	x: number
	y: number
}

function drawChart(
	ctx: CanvasRenderingContext2D,
	data: number[],
	color: string,
	w: number,
	h: number,
	pad: number
): void {
	ctx.clearRect(0, 0, w, h)

	const min = Math.min(...data)
	const max = Math.max(...data)
	const range = max - min || 1

	const points: ChartPoint[] = data.map((v, i) => ({
		x: pad + (i / (data.length - 1)) * (w - pad * 2),
		y: h - pad - ((v - min) / range) * (h - pad * 2)
	}))

	ctx.beginPath()
	ctx.strokeStyle = color
	ctx.lineWidth = 2
	ctx.lineJoin = 'round'
	ctx.moveTo(points[0].x, points[0].y)
	for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y)
	ctx.stroke()

	const grad = ctx.createLinearGradient(0, 0, 0, h)
	grad.addColorStop(0, color + '33')
	grad.addColorStop(1, color + '00')

	ctx.beginPath()
	ctx.moveTo(points[0].x, h)
	ctx.lineTo(points[0].x, points[0].y)
	for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y)
	ctx.lineTo(points[points.length - 1].x, h)
	ctx.closePath()
	ctx.fillStyle = grad
	ctx.fill()

	points.forEach(p => {
		ctx.beginPath()
		ctx.arc(p.x, p.y, 3, 0, Math.PI * 2)
		ctx.fillStyle = color
		ctx.fill()
		ctx.strokeStyle = '#fff'
		ctx.lineWidth = 1.5
		ctx.stroke()
	})
}

function MiniChart({ data, color, height = 80 }: MiniChartProps): JSX.Element {
	const canvasRef = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return
		const ctx = canvas.getContext('2d')
		if (!ctx) return
		drawChart(ctx, data, color, canvas.width, canvas.height, 4)
	}, [data, color])

	return (
		<canvas
			ref={canvasRef}
			width={500}
			height={height}
			style={{ width: '100%', height: `${height}px` }}
		/>
	)
}

interface DiffBadgeProps {
	diff: number
}

function DiffBadge({ diff }: DiffBadgeProps): JSX.Element {
	const isPositive = diff > 0
	const isNeutral = diff === 0

	return (
		<span
			style={{
				fontSize: 11,
				color: isNeutral ? '#9aaabb' : isPositive ? '#4CAF50' : '#e53935',
				fontWeight: 600,
				background: isNeutral ? '#f5f5f5' : isPositive ? '#e8f5e9' : '#ffebee',
				padding: '2px 5px',
				borderRadius: 4
			}}>
			{isPositive ? '+' : ''}
			{diff}%
		</span>
	)
}

export default function Dashboard(): JSX.Element {
	const [selectedRow, setSelectedRow] = useState<string | null>(null)

	const handleRowClick = (id: string): void => {
		setSelectedRow(selectedRow === id ? null : id)
	}

	return (
		<div
			style={{
				fontFamily: "'IBM Plex Sans', 'Roboto', sans-serif",
				background: '#f5f7fa',
				minHeight: '100vh',
				minWidth: '100vw',
				padding: '24px',
				boxSizing: 'border-box'
			}}>
			<style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        .dashboard-table { width: 100%; border-collapse: collapse; }
        .row-clickable { cursor: pointer; transition: background 0.15s; }
        .row-clickable:hover td { background: #e8f4fd !important; }
        .row-selected td { background: #dceffe !important; }
        td, th { padding: 0; margin: 0; }
        .chart-appear { animation: slideDown 0.25s ease; }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

			<div
				style={{
					maxWidth: 900,
					margin: '0 auto',
					background: '#ffffff',
					borderRadius: 12,
					boxShadow: '0 2px 20px rgba(0,0,0,0.08)',
					overflow: 'hidden'
				}}>
				<table className="dashboard-table">
					<thead>
						<tr style={{ background: '#ffffff' }}>
							<th
								style={{
									textAlign: 'left',
									padding: '14px 20px',
									fontSize: 12,
									color: '#9aaabb',
									fontWeight: 500,
									letterSpacing: '0.04em',
									borderBottom: '1px solid #e8edf2',
									width: '42%'
								}}>
								Показатель
							</th>
							<th
								style={{
									textAlign: 'right',
									padding: '14px 20px',
									fontSize: 12,
									color: '#9aaabb',
									fontWeight: 500,
									letterSpacing: '0.04em',
									borderBottom: '1px solid #e8edf2',
									background: '#edf6ff'
								}}>
								Текущий день
							</th>
							<th
								style={{
									textAlign: 'right',
									padding: '14px 20px',
									fontSize: 12,
									color: '#9aaabb',
									fontWeight: 500,
									letterSpacing: '0.04em',
									borderBottom: '1px solid #e8edf2',
									width: '18%'
								}}>
								Вчера
							</th>
							<th
								style={{
									textAlign: 'right',
									padding: '14px 20px',
									fontSize: 12,
									color: '#9aaabb',
									fontWeight: 500,
									letterSpacing: '0.04em',
									borderBottom: '1px solid #e8edf2',
									background: '#fff5f5',
									width: '18%'
								}}>
								Этот день недели
							</th>
						</tr>
					</thead>
					<tbody>
						{/* Revenue row */}
						<tr
							className={`row-clickable${selectedRow === 'revenue' ? ' row-selected' : ''}`}
							onClick={() => handleRowClick('revenue')}>
							<td
								style={{
									padding: '14px 20px',
									fontSize: 13,
									color: '#2c3e50',
									fontWeight: 500,
									borderBottom: '1px solid #e8edf2'
								}}>
								Выручка, руб
							</td>
							<td
								style={{
									padding: '14px 20px',
									fontSize: 13,
									fontWeight: 600,
									color: '#1a73e8',
									textAlign: 'right',
									borderBottom: '1px solid #e8edf2',
									background: selectedRow === 'revenue' ? undefined : '#f0f8ff'
								}}>
								500 521
							</td>
							<td
								style={{
									padding: '14px 20px',
									fontSize: 13,
									color: '#2c3e50',
									textAlign: 'right',
									borderBottom: '1px solid #e8edf2'
								}}>
								<span style={{ marginRight: 8 }}>480 521</span>
								<DiffBadge diff={4} />
							</td>
							<td
								style={{
									padding: '14px 20px',
									fontSize: 13,
									fontWeight: 600,
									color: '#2c3e50',
									textAlign: 'right',
									borderBottom: '1px solid #e8edf2',
									background: selectedRow === 'revenue' ? undefined : '#fff9f9'
								}}>
								4 805 121
							</td>
						</tr>

						{selectedRow === 'revenue' && (
							<tr className="chart-appear">
								<td
									colSpan={4}
									style={{ padding: 0, background: '#f0faf0' }}>
									<div style={{ padding: '16px 20px 12px' }}>
										<div
											style={{
												display: 'flex',
												alignItems: 'center',
												gap: 10,
												marginBottom: 8
											}}>
											<span
												style={{
													fontSize: 13,
													fontWeight: 600,
													color: '#2d5a3d'
												}}>
												📈 Выручка, руб
											</span>
											<span style={{ fontSize: 11, color: '#9aaabb' }}>
												Данные за текущий день по часам
											</span>
										</div>
										<MiniChart
											data={revenueChartData}
											color="#4CAF50"
											height={140}
										/>
									</div>
								</td>
							</tr>
						)}

						{/* Data rows */}
						{rows.map((row: Row, idx: number) => {
							const diff = calcDiff(row.today, row.yesterday)
							const isSelected = selectedRow === row.id
							const isEven = idx % 2 === 0
							const rowBg = isEven ? '#fafbfc' : '#ffffff'

							return (
								<>
									<tr
										key={row.id}
										className={`row-clickable${isSelected ? ' row-selected' : ''}`}
										onClick={() => handleRowClick(row.id)}>
										<td
											style={{
												padding: '11px 20px',
												fontSize: 13,
												color: '#2c3e50',
												borderBottom: '1px solid #e8edf2',
												background: isSelected ? undefined : rowBg
											}}>
											{row.label}
										</td>
										<td
											style={{
												padding: '11px 20px',
												fontSize: 13,
												color: '#1a2b3c',
												fontWeight: 500,
												textAlign: 'right',
												borderBottom: '1px solid #e8edf2',
												background: isSelected
													? undefined
													: isEven
														? '#f5f9ff'
														: '#f0f8ff'
											}}>
											{formatNum(row.today, row.format)}
										</td>
										<td
											style={{
												padding: '11px 20px',
												fontSize: 13,
												color: '#2c3e50',
												textAlign: 'right',
												borderBottom: '1px solid #e8edf2',
												background: isSelected ? undefined : rowBg
											}}>
											<span style={{ marginRight: diff !== 0 ? 6 : 0 }}>
												{formatNum(row.yesterday, row.format)}
											</span>
											{diff !== null && <DiffBadge diff={diff} />}
										</td>
										<td
											style={{
												padding: '11px 20px',
												fontSize: 13,
												color: '#2c3e50',
												textAlign: 'right',
												borderBottom: '1px solid #e8edf2',
												background: isSelected
													? undefined
													: isEven
														? '#fff8f8'
														: '#fff5f5'
											}}>
											{formatNum(row.weekDay, row.format)}
										</td>
									</tr>

									{isSelected && (
										<tr
											key={`${row.id}-chart`}
											className="chart-appear">
											<td
												colSpan={4}
												style={{
													padding: 0,
													background: '#f0faf0',
													borderBottom: '1px solid #c8e6c9'
												}}>
												<div style={{ padding: '16px 20px 12px' }}>
													<div
														style={{
															display: 'flex',
															alignItems: 'center',
															gap: 10,
															marginBottom: 8
														}}>
														<span
															style={{
																fontSize: 13,
																fontWeight: 600,
																color: '#2d5a3d'
															}}>
															📈 {row.label}
														</span>
														<span style={{ fontSize: 11, color: '#9aaabb' }}>
															Данные за текущий день по часам
														</span>
													</div>
													<MiniChart
														data={row.chartData}
														color="#4CAF50"
														height={140}
													/>
													<div
														style={{
															display: 'flex',
															justifyContent: 'space-between',
															marginTop: 6
														}}>
														{HOURS.map((h: string) => (
															<span
																key={h}
																style={{ fontSize: 10, color: '#aab5c0' }}>
																{h}
															</span>
														))}
													</div>
												</div>
											</td>
										</tr>
									)}
								</>
							)
						})}
					</tbody>
				</table>

				<div
					style={{
						padding: '12px 20px',
						borderTop: '1px solid #e8edf2',
						background: '#fafbfc',
						display: 'flex',
						alignItems: 'center',
						gap: 6
					}}>
					<span style={{ fontSize: 11, color: '#b0bec5' }}>
						💡 Нажмите на строку таблицы, чтобы увидеть график динамики за день
					</span>
				</div>
			</div>
		</div>
	)
}
