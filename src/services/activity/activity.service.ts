import type { ActivityRepositoryInterface } from '@/repositories/activity.repository.interface'

export class ActivityService {
  constructor(
    private readonly activityRepository: ActivityRepositoryInterface,
  ) { }

  getAllActivities() {
    return this.activityRepository.getActivities()
  }

  // todo: уточнить тип для активных активностей
  getActiveActivitiesList() {
    return this.activityRepository.getActivities({ active: true })
  }

  getActivityById(id: number) {
    return this.activityRepository.getActivityById(id)
  }
}
