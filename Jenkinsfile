pipeline {
    agent any

    triggers {
        githubPush()
    }

    environment {
        PROD_PROJECT_ID = 'futura15-prod'
        PROD_REGISTRY = 'us-east1-docker.pkg.dev'
        PROD_REPOSITORY = 'c100-docker-hub'
        PROD_IMAGE_NAME = 'prod-msv-kude-autogestion-frontend'
    }

    stages {
        stage('Check Branch') {
            steps {
                script {
                    if (env.GIT_BRANCH != 'origin/produccion') {
                        currentBuild.result = 'ABORTED'
                        error('Stopping early: this build is not on the produccion branch')
                    }
                }
            }
        }

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    // Get the short commit hash after checkout
                    def imageTag = sh(script: "git rev-parse --short HEAD", returnStdout: true).trim()

                    // Also build the production image for consistency
                    def prodFullImageName = "${PROD_REGISTRY}/${PROD_PROJECT_ID}/${PROD_REPOSITORY}/${PROD_IMAGE_NAME}:${imageTag}"
                    echo "Building Docker image for prod: ${prodFullImageName}"
                    sh "docker build -t ${prodFullImageName} ."
                }
            }
        }

        stage('Push to Artifact Registry') {
            steps {
                script {
                    // Push to the production registry
                    withCredentials([file(credentialsId: 'jenkins', variable: 'GCR_KEY')]) {
                        def imageTag = sh(script: "git rev-parse --short HEAD", returnStdout: true).trim()
                        def prodFullImageName = "${PROD_REGISTRY}/${PROD_PROJECT_ID}/${PROD_REPOSITORY}/${PROD_IMAGE_NAME}:${imageTag}"
                        echo "Pushing Docker image for prod: ${prodFullImageName}"

                        sh """
                            gcloud auth activate-service-account --key-file="$GCR_KEY"
                            gcloud auth configure-docker ${PROD_REGISTRY} --quiet
                            docker push ${prodFullImageName}
                        """
                    }
                }
            }
        }
    }

    post {
        always {
            script {
                def imageTag = sh(script: "git rev-parse --short HEAD", returnStdout: true).trim()
                def prodFullImageName = "${PROD_REGISTRY}/${PROD_PROJECT_ID}/${PROD_REPOSITORY}/${PROD_IMAGE_NAME}:${imageTag}"

                sh "docker rmi ${prodFullImageName} || true"
            }
        }
        success {
            echo 'Pipeline executed successfully!'
        }
        failure {
            echo 'The pipeline has failed.'
        }
    }
}
