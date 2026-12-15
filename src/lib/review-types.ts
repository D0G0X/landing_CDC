export interface PublicReview {
  id: string
  fullName: string
  rating: number
  comment: string
  createdAt: string
}

export interface ReviewSubmission {
  fullName: string
  rating: number
  comment: string
}
