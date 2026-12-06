using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.Models;
using WebApplication1.ViewModels;

namespace WebApplication1.Controllers
{
    public class GerenteController : Controller
    {
        private readonly AppDbContext _context;

        public GerenteController(AppDbContext context)
        {
            _context = context;
        }

        // MÉTODO AUXILIAR: pega a empresa logada
        private async Task<Empresa?> ObterEmpresaLogada()
        {
            var idUsuarioClaim = User.FindFirst("id_usuario")?.Value;
            if (string.IsNullOrEmpty(idUsuarioClaim))
                return null;

            int idUsuario = int.Parse(idUsuarioClaim);

            return await _context.Empresas
                .Include(e => e.Usuario)
                .FirstOrDefaultAsync(e => e.id_usuario == idUsuario);
        }

        // ==========================================
        // INDEX (Painel do Gerente com dados reais)
        // ==========================================
        public async Task<IActionResult> Index()
        {
            var empresa = await ObterEmpresaLogada();
            if (empresa == null)
                return RedirectToAction("Login", "Usuario");

            // 1. Descobre os IDs das vagas da empresa
            var idsVagas = await _context.Vagas
                .Where(v => v.EmpresaId == empresa.id)
                .Select(v => v.id)
                .ToListAsync();

            // 2. Preenche o ViewModel
            var viewModel = new GerenteDashboardViewModel
            {
                VagasAtivas = await _context.Vagas.CountAsync(v => v.EmpresaId == empresa.id && v.status == "Ativa"),

                TotalCandidaturas = await _context.Candidaturas
                    .CountAsync(c => idsVagas.Contains(c.id_vaga)),

                TotalContratados = await _context.Candidaturas
                    .CountAsync(c => idsVagas.Contains(c.id_vaga) && c.status == "Contratado")
            };

            // 3. Conta as entrevistas (usando o padrão de duas etapas que aprendemos)
            var idsCandidaturas = await _context.Candidaturas
                .Where(c => idsVagas.Contains(c.id_vaga))
                .Select(c => c.id)
                .ToListAsync();

            viewModel.TotalEntrevistas = await _context.Entrevistas
                .CountAsync(e => idsCandidaturas.Contains(e.id_candidatura));

            return View(viewModel);
        }

        public IActionResult Ajuda() => View();

        // ==========================================
        // LISTAR VAGAS (Dados reais)
        // ==========================================
        public async Task<IActionResult> Vagas()
        {
            var empresa = await ObterEmpresaLogada();
            if (empresa == null)
                return RedirectToAction("Login", "Usuario");

            var listaVagas = await _context.Vagas
                .Where(v => v.EmpresaId == empresa.id)
                .OrderByDescending(v => v.dt_hr)
                .ToListAsync();

            return View(listaVagas);
        }

        // ==========================================
        // CRIAR VAGA (GET)
        // ==========================================
        public IActionResult CriarVaga()
        {
            return View();
        }

        // ==========================================
        // CRIAR VAGA (POST)
        // ==========================================
        [HttpPost]
        public async Task<IActionResult> CriarVaga(CriarVagaViewModel vm)
        {
            if (!ModelState.IsValid)
                return View(vm);

            var empresa = await ObterEmpresaLogada();
            if (empresa == null)
                return RedirectToAction("Login", "Usuario");

            var descricaoFinal = vm.Descricao ?? "";

            if (vm.Requisitos != null && vm.Requisitos.Any(r => !string.IsNullOrWhiteSpace(r)))
            {
                descricaoFinal += "\n\nRequisitos:\n" +
                    string.Join("\n", vm.Requisitos.Where(r => !string.IsNullOrWhiteSpace(r)).Select(r => "- " + r));
            }

            if (vm.Diferenciais != null && vm.Diferenciais.Any(d => !string.IsNullOrWhiteSpace(d)))
            {
                descricaoFinal += "\n\nDiferenciais:\n" +
                    string.Join("\n", vm.Diferenciais.Where(d => !string.IsNullOrWhiteSpace(d)).Select(d => "- " + d));
            }

            var enderecoFinal = "";
            if (!string.IsNullOrWhiteSpace(vm.Cidade))
                enderecoFinal += vm.Cidade;
            if (!string.IsNullOrWhiteSpace(vm.Bairro))
                enderecoFinal += (enderecoFinal.Length > 0 ? " - " : "") + vm.Bairro;

            var novaVaga = new Vaga
            {
                titulo_da_vaga = vm.Titulo,
                descricao = descricaoFinal,
                status = "Ativa",
                dt_hr = vm.Prazo ?? DateTime.Now,
                endereco = enderecoFinal,
                tipo_de_trabalho = vm.Modalidade ?? vm.Tipo,
                EmpresaId = empresa.id
            };

            _context.Vagas.Add(novaVaga);
            await _context.SaveChangesAsync();

            return RedirectToAction("Vagas");
        }

        // ==========================================
        // LISTAR CANDIDATOS
        // ==========================================
        public async Task<IActionResult> Candidatos()
        {
            var empresa = await ObterEmpresaLogada();
            if (empresa == null)
                return RedirectToAction("Login", "Usuario");

            var idsVagas = await _context.Vagas
                .Where(v => v.EmpresaId == empresa.id)
                .Select(v => v.id)
                .ToListAsync();

            var listaCandidaturas = await _context.Candidaturas
                .Where(c => idsVagas.Contains(c.id_vaga))
                .ToListAsync();

            return View(listaCandidaturas);
        }

        // ==========================================
        // PERFIL DA EMPRESA
        // ==========================================
        public async Task<IActionResult> PerfilEmpresa()
        {
            var empresa = await ObterEmpresaLogada();
            if (empresa == null)
                return RedirectToAction("Login", "Usuario");

            return View(empresa);
        }

        // ==========================================
        // CHAT
        // ==========================================
        public async Task<IActionResult> Chat()
        {
            var empresa = await ObterEmpresaLogada();
            if (empresa == null)
                return RedirectToAction("Login", "Usuario");

            var conversas = await _context.Conversas
                .Where(c => c.id_empresa == empresa.id)
                .ToListAsync();

            return View(conversas);
        }
    }
}