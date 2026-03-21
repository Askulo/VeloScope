export interface RaceFormData {
  athleteName: string
  eventName: string
  sportType: 'running' | 'cycling' | 'triathlon' | 'swimming' | 'hiking'
  finishTime: string
  funFact?: string
  sponsor?: string
}

export interface RaceResults {
  narrative: string
  linkedinCaption: string
  performanceBadge: {
    athleteName: string
    eventName: string
    finishTime: string
    motivationalLine: string
  }
  socialCaption: string
}
