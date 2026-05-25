"use client"
import React from "react";
import styles from './index.module.css'

const Con = () => {
	return (
		<div className={styles["contain"]}>
			<div className={styles["view"]}>
				<div className={styles["column"]}>
					<div className={styles["row-view"]}>
						<div className={styles["column2"]}>
							<div className={styles["view2"]}>
								<span className={styles["text"]} >
									{"Perfil Crediticio"}
								</span>
							</div>
							<div className={styles["view3"]}>
								<span className={styles["text2"]} >
									{"Revisa tu salud financiera y el desglose de tu puntaje."}
								</span>
							</div>
						</div>
						<div className={styles["row-view2"]}>
							<div className={styles["view4"]}>
								<span className={styles["text3"]} >
									{"Juana Pérez"}
								</span>
							</div>
							<img
								src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/zujm10b2_expires_30_days.png"} 
								className={styles["image"]}
								alt="avatar"
							/>
						</div>
					</div>
					<div className={styles["row-view3"]}>
						<div className={styles["column3"]}>
							<div className={styles["row-view4"]}>
								<img
									src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/4pgtnvtj_expires_30_days.png"} 
									className={styles["image2"]}
									alt="icon"
								/>
								<button className={styles["button"]}
									onClick={()=>alert("Pressed!")}>
									<span className={styles["text4"]} >
										{"+12%"}
									</span>
								</button>
							</div>
							<div className={styles["view5"]}>
								<span className={styles["text5"]} >
									{"Ingreso Total"}
								</span>
							</div>
							<div className={styles["view6"]}>
								<span className={styles["text6"]} >
									{"$8,240.00"}
								</span>
							</div>
						</div>
						<div className={styles["column4"]}>
							<div className={styles["row-view5"]}>
								<img
									src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/1mmyl672_expires_30_days.png"} 
									className={styles["image2"]}
									alt="icon"
								/>
								<button className={styles["button"]}
									onClick={()=>alert("Pressed!")}>
									<span className={styles["text4"]} >
										{"+5.2%"}
									</span>
								</button>
							</div>
							<div className={styles["view7"]}>
								<span className={styles["text7"]} >
									{"Ahorros"}
								</span>
							</div>
							<div className={styles["view8"]}>
								<span className={styles["text8"]} >
									{"$14,200.00"}
								</span>
							</div>
						</div>
						<div className={styles["column5"]}>
							<div className={styles["row-view4"]}>
								<img
									src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/e4apw9hq_expires_30_days.png"} 
									className={styles["image2"]}
									alt="icon"
								/>
								<button className={styles["button2"]}
									onClick={()=>alert("Pressed!")}>
									<span className={styles["text9"]} >
										{"-1.2%"}
									</span>
								</button>
							</div>
							<div className={styles["view9"]}>
								<span className={styles["text10"]} >
									{"Gastos"}
								</span>
							</div>
							<div className={styles["view10"]}>
								<span className={styles["text11"]} >
									{"$3,450.00"}
								</span>
							</div>
						</div>
					</div>
					<div className={styles["row-view6"]}>
						<div className={styles["column6"]}>
							<div className={styles["view11"]}>
								<span className={styles["text12"]} >
									{"Score Crediticio"}
								</span>
							</div>
							<div className={styles["view12"]}
								style={{
									backgroundImage: 'url(https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/oamoi1nl_expires_30_days.png)',
								}}
								>
								<div className={styles["column7"]}>
									<span className={styles["text13"]} >
										{"742"}
									</span>
									<div className={styles["view13"]}>
										<span className={styles["text14"]} >
											{"Muy Bueno"}
										</span>
									</div>
								</div>
							</div>
							<div className={styles["view14"]}>
								<span className={styles["text15"]} >
									{"Tu puntaje está por encima del 82% de la\npoblación activa. Mantén tus pagos al día."}
								</span>
							</div>
						</div>
						<div className={styles["column8"]}>
							<div className={styles["row-view7"]}>
								<div className={styles["view15"]}>
									<span className={styles["text12"]} >
										{"Desglose Detallado"}
									</span>
								</div>
								<button className={styles["button3"]}
									onClick={()=>alert("Pressed!")}>
									<span className={styles["text16"]} >
										{"Actualizado: Sep 2025"}
									</span>
								</button>
							</div>
							<div className={styles["column9"]}>
								<div className={styles["column10"]}>
									<div className={styles["row-view8"]}>
										<div className={styles["column11"]}>
											<div className={styles["view16"]}>
												<span className={styles["text17"]} >
													{"Historial de pagos"}
												</span>
											</div>
											<div className={styles["view17"]}>
												<span className={styles["text7"]} >
													{"Pagos a tiempo en los últimos 24 meses"}
												</span>
											</div>
										</div>
										<div className={styles["view18"]}>
											<span className={styles["text18"]} >
												{"Excelente (98%)"}
											</span>
										</div>
									</div>
									<div className={styles["view19"]}>
										<div className={styles["box"]}>
										</div>
									</div>
								</div>
								<div className={styles["column10"]}>
									<div className={styles["row-view9"]}>
										<div className={styles["column12"]}>
											<div className={styles["view20"]}>
												<span className={styles["text17"]} >
													{"Uso de crédito"}
												</span>
											</div>
											<div className={styles["view21"]}>
												<span className={styles["text7"]} >
													{"Porcentaje de cupos utilizados"}
												</span>
											</div>
										</div>
										<div className={styles["view18"]}>
											<span className={styles["text18"]} >
												{"Medio (65%)"}
											</span>
										</div>
									</div>
									<div className={styles["view22"]}>
										<div className={styles["box2"]}>
										</div>
									</div>
								</div>
								<div className={styles["column10"]}>
									<div className={styles["row-view9"]}>
										<div className={styles["column12"]}>
											<div className={styles["view23"]}>
												<span className={styles["text17"]} >
													{"Edad de las cuentas"}
												</span>
											</div>
											<div className={styles["view24"]}>
												<span className={styles["text7"]} >
													{"Antigüedad promedio de productos"}
												</span>
											</div>
										</div>
										<div className={styles["view18"]}>
											<span className={styles["text18"]} >
												{"Bueno (5.4 años)"}
											</span>
										</div>
									</div>
									<div className={styles["view22"]}>
										<div className={styles["box3"]}>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div className={styles["column13"]}>
						<div className={styles["row-view10"]}>
							<div className={styles["view25"]}>
								<span className={styles["text19"]} >
									{"Historial Crediticio"}
								</span>
							</div>
							<div className={styles["row-view11"]}>
								<div className={styles["row-view12"]}>
									<img
										src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/6mqm0xno_expires_30_days.png"} 
										className={styles["image3"]}
										alt="icon"
									/>
									<div className={styles["view26"]}>
										<span className={styles["text20"]} >
											{"Descargar Historial"}
										</span>
									</div>
								</div>
								<div className={styles["view27"]}
									style={{
										backgroundImage: 'url(https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/6zjxs4n5_expires_30_days.png)',
									}}
									>
									<div className={styles["view28"]}>
										<span className={styles["text21"]} >
											{"Última semana"}
										</span>
									</div>
								</div>
							</div>
						</div>
						<div className={styles["column14"]}>
							<img
								src={"https://storage.googleapis.com/tagjs-prod.appspot.com/v1/mzSgd5r7UR/1gtlbkbk_expires_30_days.png"} 
								className={styles["image4"]}
								alt="chart"
							/>
							<div className={styles["row-view13"]}>
								<div className={styles["view29"]}>
									<span className={styles["text22"]} >
										{"Lun"}
									</span>
								</div>
								<div className={styles["view26"]}>
									<span className={styles["text22"]} >
										{"Mar"}
									</span>
								</div>
								<div className={styles["view26"]}>
									<span className={styles["text22"]} >
										{"Mie"}
									</span>
								</div>
								<div className={styles["view29"]}>
									<span className={styles["text22"]} >
										{"Jue"}
									</span>
								</div>
								<div className={styles["view29"]}>
									<span className={styles["text22"]} >
										{"Vie"}
									</span>
								</div>
								<div className={styles["view29"]}>
									<span className={styles["text22"]} >
										{"Sab"}
									</span>
								</div>
								<div className={styles["view26"]}>
									<span className={styles["text22"]} >
										{"Dom"}
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export default Con;