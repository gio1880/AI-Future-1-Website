from robot_base import hub, RAM, LAM, make_robot
from pybricks.tools import multitask, run_task, wait
from pybricks.parameters import Stop

robot = make_robot()
robot.settings(straight_speed=720, straight_acceleration=400, turn_rate=600, turn_acceleration=400)

async def main():
   if hub.imu.ready():
      print(robot.heading_control.pid())
      # LAM.run_time(-1000,1400
      await robot.straight(1025)
      
      await robot.straight(-500)




# Runs the main program from start to finish.
run_task(main())
