import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { WaterBotService } from './water.bot.service';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [WaterBotService],
})
export class AppModule {}
