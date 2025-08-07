pipeline {
    agent any

    triggers {
        githubPush()
    }

    environment {
        PROJECT_ID = 'devops-404418'
        REGISTRY = 'us-east1-docker.pkg.dev'
        REPOSITORY = 'c100-docker-hub'
        IMAGE_NAME = 'msv-kude-autogestion-front' 
        IMAGE_TAG = "${env.GIT_COMMIT.take(7)}"
        FULL_IMAGE_NAME = "${REGISTRY}/${PROJECT_ID}/${REPOSITORY}/${IMAGE_NAME}:${IMAGE_TAG}"
    }

    stages {
        stage('Check Branch') {
            steps {
                script {
                    if (env.GIT_BRANCH != 'origin/develop') {
                        currentBuild.result = 'ABORTED'
                        error('Stopping early: this build is not on the develop branch')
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
                    sh "docker build -t ${FULL_IMAGE_NAME} ."
                }
            }
        }

        stage('Push to Artifact Registry') {
            steps {
                withCredentials([file(credentialsId: 'gcr-credentials', variable: 'GCR_KEY')]) {
                    sh '''
                        gcloud auth activate-service-account --key-file="$GCR_KEY"
                        gcloud auth configure-docker ${REGISTRY} --quiet
                        docker push ${FULL_IMAGE_NAME}
                    '''
                }
            }
        }
    }

    post {
        always {
            sh "docker rmi ${FULL_IMAGE_NAME} || true"
        }
        success {
            echo 'Pipeline ejecutado con éxito!'
        }
        failure {
            echo 'El pipeline ha fallado.'
        }
    }
}