namespace WebApplication1.ViewModels
{
    public class GerenteDashboardViewModel
    {
        public int TotalCandidaturas { get; set; }
        public int VagasAtivas { get; set; }
        public int TotalEntrevistas { get; set; }
        public int TotalContratados { get; set; }

        // Futuramente podemos adicionar listas de vagas e candidatos recentes aqui
    }
}