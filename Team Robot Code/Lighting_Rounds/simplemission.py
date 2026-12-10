from robot_base import hub, RAM, LAM, make_robot
from pybricks.tools import multitask, run_task, wait
from pybricks.parameters import Stop

robot = make_robot()
robot.settings(straight_speed=820, straight_acceleration=500, turn_rate=600, turn_acceleration=500)

#Run E completes mission 11 and 13. transition from blue to red.
async def main():
   if hub.imu.ready():
        await robot.straight(215,then=Stop.HOLD)
        await RAM.run_time(-1300,1450)
        await robot.turn(15,then=Stop.HOLD)
        await RAM.run_time(1300,750)
        # await robot.turn(-15)
        robot.settings(straight_speed=820, straight_acceleration=800, turn_rate=800, turn_acceleration=600)
        await robot.straight(-1205,then=Stop.HOLD)
        # await robot.turn(-23,then=Stop.NONE)
        # print(hub.imu.heading())
        # await robot.straight(800,then=Stop.NONE)


# Runs the main program from start to finish.
run_task(main())
