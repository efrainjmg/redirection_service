variable "aws_region" {
  description = "AWS Region"
  type        = string
  default     = "us-east-1"
}

variable "table_name" {
  description = "Name of the DynamoDB table for URL shortening"
  type        = string
  default     = "UrlShortenerTable"
}
